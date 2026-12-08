#!/usr/bin/env node
// Run a prompt × variant × model × effort matrix through Claude Code in isolated workspaces.
//
//   node scripts/run.mjs --preset standard
//   node scripts/run.mjs --prompt diagram --variants baseline,archify --models opus,haiku --efforts high
//   node scripts/run.mjs --id my-prompt --text "…" --variants baseline,auto
//
// Each run gets an empty folder under work/, loads only the plugins its variant names
// (`--setting-sources project` keeps your own skills, plugins, hooks and CLAUDE.md out),
// and its transcript, metrics and generated files are copied to docs/results/<prompt>/<run-id>/.
import { spawn, spawnSync } from "node:child_process";
import {
  copyFileSync, cpSync, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import {
  PLUGIN_DIR, RESULTS_DIR, ROOT, WORK_DIR, claudeVersion, pickPrimary, findClaude, list, listPrompts, loadConfig, loadPrompt, parseArgs, runId,
} from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const config = loadConfig();
const opts = {
  concurrency: Number(args.concurrency ?? config.run.concurrency),
  timeoutMin: Number(args.timeout ?? config.run.timeoutMinutes),
  budget: Number(args.budget ?? config.run.maxBudgetUsd),
  repeat: Number(args.repeat ?? 1),
  force: Boolean(args.force),
  dryRun: Boolean(args["dry-run"]),
};

if (args.help) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 11).join("\n").replace(/^\/\/ ?/gm, ""));
  process.exit(0);
}

// ---------- build the matrix ----------
if (args.text) {
  if (!args.id) throw new Error("--text needs --id <prompt-id>");
  writeFileSync(join(ROOT, "prompts", `${args.id}.md`), String(args.text).trim() + "\n");
  args.prompt = args.id;
}

function expandPreset(name, seen = new Set()) {
  const p = config.presets[name];
  if (!p) throw new Error(`Unknown preset "${name}". Known: ${Object.keys(config.presets).join(", ")}`);
  if (seen.has(name)) return [];
  seen.add(name);
  return p.flatMap((entry) => (typeof entry === "string" ? expandPreset(entry, seen) : [entry]));
}

const groups = args.preset
  ? list(args.preset).flatMap((n) => expandPreset(n))
  : [{
      prompt: list(args.prompt) ?? listPrompts(),
      variants: list(args.variants) ?? ["baseline"],
      models: list(args.models) ?? ["opus"],
      efforts: list(args.efforts) ?? ["high"],
    }];

const cells = [];
const seenIds = new Set();
for (const g of groups) {
  for (const prompt of [g.prompt].flat())
    for (const variant of g.variants)
      for (const model of g.models)
        for (const effort of g.efforts)
          for (let rep = 1; rep <= opts.repeat; rep++) {
            if (!config.variants[variant]) throw new Error(`Unknown variant "${variant}"`);
            if (!config.models[model]) throw new Error(`Unknown model "${model}"`);
            if (!config.efforts.includes(effort)) throw new Error(`Unknown effort "${effort}"`);
            const cell = { prompt, variant, model, effort, rep };
            cell.id = runId(cell);
            if (!seenIds.has(cell.id)) { seenIds.add(cell.id); cells.push(cell); }
          }
}

const todo = cells.filter((c) => {
  if (opts.force) return true;
  const meta = join(RESULTS_DIR, c.prompt, c.id, "meta.json");
  return !(existsSync(meta) && JSON.parse(readFileSync(meta, "utf8")).status === "ok");
});

console.log(`${cells.length} runs in matrix, ${todo.length} to do (${cells.length - todo.length} already have results; --force to redo).`);
for (const c of todo) console.log(`  · ${c.id}`);
if (opts.dryRun || todo.length === 0) process.exit(0);

for (const c of todo)
  for (const p of config.variants[c.variant].plugins)
    if (!existsSync(join(PLUGIN_DIR, p, ".claude-plugin", "plugin.json")) && !existsSync(join(PLUGIN_DIR, p, "skills")))
      throw new Error(`Plugin "${p}" is not set up. Run: npm run setup`);

const CLAUDE = findClaude();
const CLAUDE_VERSION = claudeVersion(CLAUDE);
console.log(`Claude Code ${CLAUDE_VERSION} at ${CLAUDE}\n`);

// ---------- sanitizing ----------
const HOME = homedir();
const pathForms = (p) => {
  const fwd = p.replace(/\\/g, "/");
  return [...new Set([p, fwd, p.replace(/\\/g, "\\\\"), encodeURI("file:///" + fwd).replace("file:///", ""), fwd.replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`)])];
};
// Claude Code names its per-folder session store after the path with every other character turned into "-"
// (C:\Users\me\x → C--Users-me-x), which the forms above do not catch.
const mangle = (p) => p.replace(/[^A-Za-z0-9]/g, "-");
const REPLACEMENTS = [
  ...pathForms(WORK_DIR).map((f) => [f, "<work>"]),
  ...pathForms(ROOT).map((f) => [f, "<bench>"]),
  ...pathForms(HOME).map((f) => [f, "~"]),
  [mangle(HOME), mangle(join(dirname(HOME), "user"))],
].sort((a, b) => b[0].length - a[0].length);

function scrub(text) {
  let out = text;
  for (const [from, to] of REPLACEMENTS) out = out.split(from).join(to);
  return out.replace(new RegExp(`([\\\\/])${escapeRe(HOME.split(sep).pop())}([\\\\/])`, "g"), "$1user$2");
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const TEXT_EXT = new Set([".html", ".htm", ".md", ".json", ".css", ".js", ".mjs", ".svg", ".txt", ".csv", ".yaml", ".yml"]);
const SKIP_DIRS = new Set([".claude", "node_modules", ".git"]);
// taste-skill's QA loop keeps a Chrome profile and pools of downloaded candidate photos (~200 MB a run) that the page
// never uses; its reports and screenshots next to them are kept.
const SKIP_SCRATCH = /^\.taste-skill[\\/](chrome-[^\\/]*|cand\d*)$/;
const MAX_FILE = 20 * 1024 * 1024;

function walk(dir, base = dir, acc = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) { if (!SKIP_DIRS.has(ent.name) && !SKIP_SCRATCH.test(relative(base, full))) walk(full, base, acc); }
    else if (ent.isFile()) acc.push(relative(base, full));
  }
  return acc;
}

// GitHub Pages does not reliably serve dot-folders such as .archify/, so rename them.
const publicPath = (rel) => rel.split(sep).map((seg) => (seg.startsWith(".") ? `dot-${seg.slice(1)}` : seg)).join("/");

const sha = (file) => createHash("sha1").update(readFileSync(file)).digest("hex");

// Inputs a prompt needs (a Mermaid file, a small repo) live in fixtures/<prompt-id>/ and are copied into the
// empty workspace before the run. Returns their hashes so unchanged inputs are not reported as outputs.
function seedFixture(prompt, work) {
  const dir = join(ROOT, "fixtures", prompt);
  if (!existsSync(dir)) return new Map();
  cpSync(dir, work, { recursive: true });
  return new Map(walk(work).map((rel) => [rel, sha(join(work, rel))]));
}

function collectOutputs(work, outDir, inputs = new Map()) {
  const files = [];
  for (const rel of walk(work)) {
    if (inputs.has(rel) && inputs.get(rel) === sha(join(work, rel))) continue;
    const src = join(work, rel);
    const st = statSync(src);
    if (st.size > MAX_FILE) { files.push({ path: null, original: rel.split(sep).join("/"), bytes: st.size, skipped: "too large" }); continue; }
    const pub = publicPath(rel);
    const dest = join(outDir, ...pub.split("/"));
    mkdirSync(dirname(dest), { recursive: true });
    const ext = rel.slice(rel.lastIndexOf(".")).toLowerCase();
    if (TEXT_EXT.has(ext)) writeFileSync(dest, scrub(readFileSync(src, "utf8")));
    else copyFileSync(src, dest);
    files.push({ path: `output/${pub}`, original: rel.split(sep).join("/"), bytes: st.size, mtimeMs: st.mtimeMs });
  }
  return files;
}

// Keep the transcript readable and publishable: drop signatures and machine-specific init fields, cap tool output.
const INIT_KEEP = ["type", "subtype", "model", "permissionMode", "claude_code_version", "tools", "skills", "plugins", "agents", "mcp_servers", "output_style"];
function cleanEvent(ev) {
  if (ev.type === "system" && ev.subtype === "init") {
    const o = Object.fromEntries(INIT_KEEP.filter((k) => k in ev).map((k) => [k, ev[k]]));
    if (o.plugins) o.plugins = o.plugins.map(({ name, version, source }) => ({ name, version, source }));
    return o;
  }
  const content = ev.message?.content;
  if (Array.isArray(content)) {
    for (const c of content) {
      delete c.signature;
      if (c.type === "redacted_thinking") c.data = "[redacted]";
      if (c.type === "tool_result") {
        const cap = (s) => (typeof s === "string" && s.length > 8000 ? s.slice(0, 8000) + `\n…[${s.length - 8000} more chars]` : s);
        if (typeof c.content === "string") c.content = cap(c.content);
        else if (Array.isArray(c.content)) for (const x of c.content) {
          if (x.type === "text") x.text = cap(x.text);
          if (x.type === "image") x.source = { type: "omitted" };
        }
      }
    }
  }
  delete ev.tool_use_result;
  delete ev.uuid;
  delete ev.session_id;
  return ev;
}

// ---------- one run ----------
function buildArgs(cell, promptText, settingsFile) {
  const v = config.variants[cell.variant];
  const r = config.run;
  const text = v.invoke ? [`/${v.invoke}`, v.invokeArgs, promptText].filter(Boolean).join(" ") : promptText;
  const a = [
    "-p", text,
    "--model", config.models[cell.model],
    "--effort", cell.effort,
    "--output-format", "stream-json", "--verbose",
    "--no-session-persistence",
    "--setting-sources", "project",
    "--strict-mcp-config",
    "--settings", settingsFile,
    "--permission-mode", "acceptEdits",
    "--permission-prompts", "none",
    "--max-budget-usd", String(opts.budget),
    "--append-system-prompt", r.appendSystemPrompt,
    "--allowed-tools", ...r.allowedTools,
    "--disallowed-tools", ...r.disallowedTools,
  ];
  for (const p of v.plugins) a.push("--plugin-dir", join(PLUGIN_DIR, p));
  return a;
}

function killTree(child) {
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
  else child.kill("SIGKILL");
}

async function runCell(cell) {
  const promptText = loadPrompt(cell.prompt);
  const variant = config.variants[cell.variant];
  const work = join(WORK_DIR, cell.id);
  const resDir = join(RESULTS_DIR, cell.prompt, cell.id);
  rmSync(work, { recursive: true, force: true });
  rmSync(resDir, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const inputs = seedFixture(cell.prompt, work);
  mkdirSync(resDir, { recursive: true });

  const settingsFile = join(WORK_DIR, `${cell.id}.settings.json`);
  writeFileSync(settingsFile, JSON.stringify(config.run.settings, null, 2));
  const rawFile = join(WORK_DIR, `${cell.id}.raw.jsonl`);
  const raw = createWriteStream(rawFile);
  const cliArgs = buildArgs(cell, promptText, settingsFile);

  const m = {
    id: cell.id, prompt: cell.prompt, variant: cell.variant, variantLabel: variant.label,
    invoke: variant.invoke ?? null, model: cell.model, modelId: config.models[cell.model], effort: cell.effort, rep: cell.rep,
    plugins: variant.plugins.map((p) => ({ id: p, repo: config.skills[p].repo, commit: config.skills[p].commit })),
    claudeVersion: CLAUDE_VERSION, startedAt: new Date().toISOString(),
    skillsAvailable: [], skillCalls: [], toolCounts: {}, subagents: 0, rateLimited: false,
  };
  const started = Date.now();
  let buf = "";
  let result = null;
  let stderr = "";

  const handle = (line) => {
    if (!line.trim()) return;
    let ev;
    try { ev = JSON.parse(line); } catch { return; }
    if (ev.type === "system" && ev.subtype === "init") {
      m.skillsAvailable = ev.skills ?? [];
      m.modelResolved = ev.model;
      m.pluginsLoaded = (ev.plugins ?? []).filter((p) => p.path !== "builtin").map((p) => `${p.name}@${p.version ?? "?"}`);
    }
    if (ev.type === "assistant" && Array.isArray(ev.message?.content)) {
      for (const c of ev.message.content) {
        if (c.type !== "tool_use") continue;
        m.toolCounts[c.name] = (m.toolCounts[c.name] ?? 0) + 1;
        if (c.name === "Skill") m.skillCalls.push(c.input?.skill ?? c.input?.command ?? JSON.stringify(c.input));
        if (c.name === "Task" || c.name === "Agent") m.subagents++;
      }
    }
    if (ev.type === "rate_limit_event") {
      const info = ev.rate_limit_info ?? {};
      if (info.status === "allowed_warning") m.limitWarning = { type: info.rateLimitType, utilization: info.utilization };
      if (info.status === "rejected") {
        m.rateLimited = true;
        m.limit = { type: info.rateLimitType, resetsAt: info.resetsAt ? new Date(info.resetsAt * 1000).toISOString() : null };
      }
    }
    if (ev.type === "result") result = ev;
  };

  const child = spawn(CLAUDE, cliArgs, { cwd: work, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, CLAUDE_CODE_DISABLE_TERMINAL_TITLE: "1" } });
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (d) => {
    raw.write(d);
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) { handle(buf.slice(0, i)); buf = buf.slice(i + 1); }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (d) => { stderr += d; });

  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; killTree(child); }, opts.timeoutMin * 60_000);
  const code = await new Promise((res) => child.on("close", res));
  clearTimeout(timer);
  handle(buf);
  await new Promise((res) => raw.end(res));

  m.finishedAt = new Date().toISOString();
  m.wallMs = Date.now() - started;
  m.exitCode = code;
  if (result) {
    m.durationMs = result.duration_ms;
    m.durationApiMs = result.duration_api_ms;
    m.numTurns = result.num_turns;
    m.costUsd = result.total_cost_usd;
    const u = result.usage ?? {};
    m.usage = { input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0 };
    m.modelUsage = result.modelUsage ?? null;
    m.resultSubtype = result.subtype;
    writeFileSync(join(resDir, "response.md"), scrub(String(result.result ?? "")));
  }
  m.status = timedOut ? "timeout" : result && !result.is_error && result.subtype === "success" && code === 0 ? "ok" : m.limit ? "limit" : "error";
  if (m.status !== "ok") m.error = scrub((result?.subtype ? `result: ${result.subtype}. ` : "") + (stderr.trim().slice(-2000) || `exit code ${code}`));

  if (inputs.size) m.fixture = [...inputs.keys()].map((r) => r.split(sep).join("/"));
  m.files = collectOutputs(work, join(resDir, "output"), inputs);
  m.primary = pickPrimary(m.files, String(result?.result ?? ""));
  for (const f of m.files) delete f.mtimeMs;

  const cleaned = readFileSync(rawFile, "utf8").split("\n").filter(Boolean).map((l) => {
    try { return JSON.stringify(cleanEvent(JSON.parse(l))); } catch { return null; }
  }).filter(Boolean).join("\n");
  writeFileSync(join(resDir, "transcript.jsonl"), scrub(cleaned) + "\n");
  writeFileSync(join(resDir, "command.txt"), scrub(["claude", ...cliArgs.map((x) => (/[\s"']/.test(x) ? JSON.stringify(x) : x))].join(" ")) + "\n");
  writeFileSync(join(resDir, "meta.json"), JSON.stringify(m, null, 2));
  return m;
}

// ---------- pool ----------
const fmtMin = (ms) => `${(ms / 60000).toFixed(1)}m`;
let next = 0;
let done = 0;
const summary = [];
let limitHit = null; // once the account's usage limit rejects a run, every later run would fail too
async function worker() {
  while (next < todo.length && !limitHit) {
    const cell = todo[next++];
    console.log(`▶ start  ${cell.id}`);
    let m;
    try { m = await runCell(cell); }
    catch (e) { m = { id: cell.id, status: "crash", error: String(e?.stack ?? e) }; }
    done++;
    summary.push(m);
    const skills = m.skillCalls?.length ? ` skills=[${m.skillCalls.join(", ")}]` : "";
    console.log(`${m.status === "ok" ? "✔" : "✘"} ${m.status.padEnd(7)} ${cell.id}  ${m.wallMs ? fmtMin(m.wallMs) : ""} $${(m.costUsd ?? 0).toFixed(2)} files=${m.files?.length ?? 0}${skills}  (${done}/${todo.length})`);
    if (m.status !== "ok") console.log(`    ${String(m.error).split("\n").slice(-3).join("\n    ")}`);
    if (m.status === "limit" && !limitHit) {
      limitHit = m.limit;
      const at = m.limit?.resetsAt ? new Date(m.limit.resetsAt).toLocaleString() : "unknown";
      console.log(`\n⏸ Usage limit (${m.limit?.type ?? "?"}) reached, resets ${at}. Not starting the remaining runs; rerun the same command after the reset.`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(opts.concurrency, todo.length) }, worker));

const ok = summary.filter((m) => m.status === "ok").length;
const notStarted = todo.length - summary.length;
console.log(`\nDone: ${ok}/${summary.length} ok${notStarted ? `, ${notStarted} not started (usage limit)` : ""}. Next: npm run shots && npm run site`);
process.exit(ok === summary.length ? 0 : 1);
