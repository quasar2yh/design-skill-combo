#!/usr/bin/env node
// Check what benchmark runs need, without starting one: tools, sign-in, browser, and the pinned skills.
//   npm run doctor
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  CODEX_SKILLS_DIR, MARKETPLACE, PLUGIN_DIR, RESULTS_DIR, ROOT, SRC_DIR, claudeSignedIn, claudeVersion, findClaude, gitCache, loadConfig, loadRubrics, mediaOf,
} from "./lib.mjs";
import { codexSkills, findCodex } from "./codex.mjs";
import { fssFirst, fssSteps, fssVariants } from "./fss.mjs";

const config = loadConfig();
let failures = 0;
const ok = (label, detail = "") => console.log(`  ✔ ${label}${detail ? ` — ${detail}` : ""}`);
const warn = (label, detail, fix) => console.log(`  ! ${label} — ${detail}${fix ? `\n      → ${fix}` : ""}`);
const fail = (label, detail, fix) => {
  failures++;
  console.log(`  ✖ ${label} — ${detail}${fix ? `\n      → ${fix}` : ""}`);
};
const section = (title) => console.log(`\n${title}`);
const samePath = (a, b) => {
  const norm = (p) => { try { return realpathSync(p).toLowerCase(); } catch { return String(p).toLowerCase(); } };
  return norm(a) === norm(b);
};

// ---------- tools ----------
section("Tools");
const node = Number(process.versions.node.split(".")[0]);
if (node >= 20) ok("Node.js", process.versions.node);
else fail("Node.js", `${process.versions.node} is too old`, "Install Node.js 20 or later");

const git = spawnSync("git", ["--version"], { encoding: "utf8" });
if (git.status === 0) ok("git", git.stdout.trim().replace(/^git version /, ""));
else fail("git", "not found", "Install git");

let chromium = null;
try {
  ({ chromium } = await import("playwright-core"));
  ok("playwright-core", "installed");
} catch {
  fail("playwright-core", "not installed", "Run: npm ci");
}
if (chromium) {
  let browser = null;
  for (const channel of ["chrome", "msedge", "chromium"]) {
    try { browser = await chromium.launch({ channel }); ok("Browser for screenshots", channel); break; } catch { /* try next */ }
  }
  if (browser) await browser.close();
  else fail("Browser for screenshots", "no Chrome, Edge or Playwright Chromium", "Install Chrome or Edge, or run: npx playwright install chromium");
}

// ---------- Claude Code ----------
section("Claude Code");
let claude = null;
try {
  claude = findClaude();
  const version = claudeVersion(claude);
  ok("CLI", `${version} at ${claude}`);
  const signedIn = claudeSignedIn(claude);
  if (signedIn) ok("Signed in");
  else if (signedIn === false && process.env.ANTHROPIC_API_KEY) ok("API key", "ANTHROPIC_API_KEY is set");
  else if (signedIn === false) fail("Signed in", "no", "Run `claude` once and sign in in the browser");
  else warn("Signed in", "this CLI version cannot report it");

  // Time and cost moved a lot between Claude Code versions, so say which version the newest results used.
  const index = join(RESULTS_DIR, "index.json");
  if (existsSync(index)) {
    const runs = (JSON.parse(readFileSync(index, "utf8")).runs ?? []).filter((r) => r.claudeVersion && r.startedAt);
    const latest = runs.sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))[0];
    if (latest && latest.claudeVersion !== version) {
      warn("Version", `the newest results used ${latest.claudeVersion}`, "Time and cost of new runs are not directly comparable with those");
    } else if (latest) ok("Version", `same as the newest results (${latest.claudeVersion})`);
  }
} catch (e) {
  fail("CLI", "not found", "Install it (see README) or set CLAUDE_BIN to its path");
}

// ---------- Codex (GPT models only) ----------
section("Codex CLI (only for GPT models)");
try {
  const codex = findCodex();
  ok("CLI", `${codex.version} at ${codex.bin}`);
  const login = spawnSync(codex.bin, ["login", "status"], { encoding: "utf8" });
  if (login.status === 0) ok("Signed in");
  else warn("Signed in", "no", "Run `codex` and choose Sign in with ChatGPT");
} catch {
  warn("CLI", "not found (0.176.0 or later)", "Install it only if you run GPT models (see README), or set CODEX_BIN");
}

// ---------- skills ----------
section("Skills (pinned in bench.config.json, installed inside this repository)");
const ids = Object.keys(config.skills);
let setupNeeded = false;
for (const id of ids) {
  const s = config.skills[id];
  const src = join(SRC_DIR, id);
  const head = existsSync(src) ? gitCache(src, "rev-parse", "HEAD").stdout.trim() : "";
  const plugin = join(PLUGIN_DIR, id);
  const built = existsSync(join(plugin, ".claude-plugin")) || existsSync(join(plugin, "skills"));
  if (head !== s.commit) { setupNeeded = true; fail(id, head ? `checked out ${head.slice(0, 7)}, pinned ${s.commit.slice(0, 7)}` : "not downloaded"); continue; }
  if (!built) { setupNeeded = true; fail(id, "plugin directory missing"); continue; }
  if (s.benchOnly) { ok(id, `${s.commit.slice(0, 7)} (benchmark runs only)`); continue; }
  const codexHere = existsSync(join(CODEX_SKILLS_DIR, id));
  ok(id, `${s.commit.slice(0, 7)}${codexHere ? "" : " (Codex project skills missing)"}`);
  if (!codexHere) setupNeeded = true;
}

// Project-scope plugins for Claude Code sessions opened in this repository.
if (claude) {
  const r = spawnSync(claude, ["plugin", "list", "--json"], { cwd: ROOT, encoding: "utf8" });
  let installed = [];
  try { installed = JSON.parse(r.stdout); } catch { /* reported below */ }
  const names = ids.filter((id) => !config.skills[id].benchOnly).map((id) => {
    const manifest = join(PLUGIN_DIR, id, ".claude-plugin", "plugin.json");
    return `${existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).name : config.skills[id].pluginName}@${MARKETPLACE}`;
  });
  const missing = names.filter((name) => !installed.some((p) => p.id === name && p.scope === "project" && p.enabled && samePath(p.projectPath ?? "", ROOT)));
  if (!missing.length) ok("Claude Code project plugins", `${names.length} enabled for this repository`);
  else { setupNeeded = true; warn("Claude Code project plugins", `not installed: ${missing.join(", ")}`); }

  // The same skills installed for every project load next to the project copies here.
  const userPlugins = installed.filter((p) => p.scope === "user" && ids.some((id) => p.id.startsWith(`${config.skills[id].pluginName}@`)));
  for (const p of userPlugins) warn("Also installed for all projects", p.id, `Remove it if you only use it here: claude plugin uninstall ${p.id} --scope user`);
}
// Every skill and file the FSS steps name must be in its pack.
const fssMissing = fssVariants().flatMap((v) => {
  const [id] = config.variants[v]?.plugins ?? [];
  if (!id) return [`${v}: no such skill variant`];
  const dir = join(PLUGIN_DIR, id, "skills");
  if (!existsSync(dir)) return []; // setup reported above
  const steps = mediaOf(loadRubrics().rubrics).flatMap((medium) => fssSteps(v, medium) ?? []);
  return [...new Set([`${fssFirst(v)}/SKILL.md`, ...steps.map((s) => (s.ref ? `${fssFirst(v)}/${s.ref}` : `${s.skill}/SKILL.md`))])]
    .filter((f) => !existsSync(join(dir, f))).map((f) => `${v}: ${f}`);
});
if (fssMissing.length) fail("FSS steps", fssMissing.join(", "), "Fix prompts/fss/ or run: npm run setup");
else ok("FSS steps", `${fssVariants().length} skill packs in prompts/fss/`);
let skillNames = [];
try { skillNames = codexSkills({ plugins: ids.filter((id) => existsSync(join(PLUGIN_DIR, id))) }, config).map((s) => s.name); } catch { /* setup reported */ }
const userDirs = [join(homedir(), ".claude", "skills"), join(homedir(), ".agents", "skills"), join(homedir(), ".codex", "skills")];
const duplicates = userDirs.flatMap((dir) => (existsSync(dir) ? readdirSync(dir) : []).filter((n) => skillNames.includes(n)).map((n) => join(dir, n)));
if (duplicates.length) {
  warn("Skills with the same names in your user folders", `${duplicates.length} found. Benchmark runs do not load them, but every project does, at whatever version is there`,
    `To keep them in this repository only, delete: ${duplicates.join(", ")}`);
}
if (setupNeeded) console.log("\n  → Run: npm run setup");

console.log(failures ? `\n${failures} problem(s) to fix before running the benchmark.` : "\nReady to run the benchmark.");
process.exit(failures ? 1 : 0);
