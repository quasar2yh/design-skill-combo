#!/usr/bin/env node
// Run a prompt × variant × model × effort matrix through Claude Code or Codex.
//
//   node scripts/run.mjs --preset standard
//   node scripts/run.mjs --preset gpt-pilot
//   node scripts/run.mjs --prompt diagram --variants baseline,archify --models opus,haiku --efforts high
//   node scripts/run.mjs --id my-prompt --text "…" --variants baseline,auto
//   node scripts/run.mjs --preset standard --repeat 2    a second run of each condition (at most 2)
//
// A run's time and cost caps are `run.timeoutMinutes` and `run.maxBudgetUsd` in bench.config.json, unless its preset
// entry sets its own; --timeout and --budget override both. Runs at effort max have no caps, unless --timeout or
// --budget sets one. All other runs of a prompt get the same caps, so presets that name one prompt with different caps
// cannot run together.
//
// Each run gets an empty folder under work/, loads only the plugins its variant names
// (`--setting-sources project` keeps your own skills, plugins, hooks and CLAUDE.md out),
// and its transcript, metrics and generated files are copied to docs/results/<prompt>/<run-id>/.
import { spawn, spawnSync } from "node:child_process";
import {
  copyFileSync, cpSync, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import {
  PLUGIN_DIR, RESULTS_DIR, ROOT, WORK_DIR, claudeSignedIn, claudeVersion, pickPrimary, findClaude, list, listPrompts, loadConfig, loadPrompt, loadRubrics,
  mediumOf, parseArgs, runId, sumResults,
} from "./lib.mjs";
import { stageOf } from "./stage.mjs";
import { buildCodexArgs, cleanCodexEvent, codexEvents, codexIsolation, codexShellEnv, codexSkills, findCodex, stageCodexSkills } from "./codex.mjs";

const args = parseArgs(process.argv.slice(2));
const config = loadConfig();
const opts = {
  concurrency: Number(args.concurrency ?? config.run.concurrency),
  repeat: Number(args.repeat ?? 1),
  force: Boolean(args.force),
  dryRun: Boolean(args["dry-run"]),
};
// Each condition runs at most twice from now on; the third diagram runs made earlier stay.
const MAX_REPEAT = 2;
if (!(opts.repeat >= 1 && opts.repeat <= MAX_REPEAT)) throw new Error(`--repeat must be 1 or ${MAX_REPEAT}.`);

if (args.help) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 17).join("\n").replace(/^\/\/ ?/gm, ""));
  process.exit(0);
}

// ---------- build the matrix ----------
function validatePromptId(id) {
  if (!/^[\w-][\w.-]*$/.test(id)) throw new Error(`Invalid prompt ID: ${id}`);
}

if (args.text) {
  if (!args.id) throw new Error("--text needs --id <prompt-id>");
  validatePromptId(args.id);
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

const modelOverride = list(args.models);
const expandModels = (models) => models.flatMap((model) => config.modelGroups?.[model] ?? model);
const groups = args.preset
  ? list(args.preset).flatMap((n) => expandPreset(n))
  : [{
      prompt: list(args.prompt) ?? listPrompts(),
      variants: list(args.variants) ?? ["baseline"],
      models: ["opus"],
      efforts: list(args.efforts) ?? ["high"],
    }];

const ENTRY_KEYS = ["prompt", "variants", "models", "efforts", "timeoutMinutes", "maxBudgetUsd"];
/** The caps of a preset entry's runs at one effort, null for none: effort max may take the time and cost it needs. Codex has no cost cap. */
function capsOf(entry, runner, effort) {
  const cap = (flag, key) => {
    if (effort === "max" && args[flag] === undefined) return null;
    const v = args[flag] === true ? NaN : Number(args[flag] ?? entry[key] ?? config.run[key]);
    // setTimeout() fires at once above 24.8 days, so a day is the most a run may take.
    if (!(v > 0 && (flag !== "timeout" || v <= 1440))) throw new Error(`--${flag} (${key}) must be a number above 0${flag === "timeout" ? ", at most 1440 minutes" : ""}.`);
    return v;
  };
  return { timeoutMinutes: cap("timeout", "timeoutMinutes"), ...(runner === "claude" && { maxBudgetUsd: cap("budget", "maxBudgetUsd") }) };
}
const capText = (caps) => [caps.timeoutMinutes && `${caps.timeoutMinutes} min`, caps.maxBudgetUsd && `$${caps.maxBudgetUsd}`].filter(Boolean).join(", ") || "no caps";

const cells = [];
const seenIds = new Set();
const promptCaps = new Map();
for (const g of groups) {
  const unknown = Object.keys(g).filter((k) => !ENTRY_KEYS.includes(k));
  if (unknown.length) throw new Error(`Unknown key in a preset entry: ${unknown.join(", ")}. Known: ${ENTRY_KEYS.join(", ")}`);
  for (const prompt of [g.prompt].flat())
    for (const variant of g.variants)
      for (const model of expandModels(modelOverride ?? g.models))
        for (const effort of g.efforts)
          for (let rep = 1; rep <= opts.repeat; rep++) {
            validatePromptId(prompt);
            if (!config.variants[variant]) throw new Error(`Unknown variant "${variant}"`);
            if (!config.models[model]) throw new Error(`Unknown model "${model}"`);
            if (!config.efforts.includes(effort)) throw new Error(`Unknown effort "${effort}"`);
            const runner = config.models[model].startsWith("gpt-") ? "codex" : "claude";
            if (runner === "codex" && args.budget !== undefined) throw new Error("--budget is supported only by Claude Code.");
            const caps = capsOf(g, runner, effort);
            const capsKey = `${prompt} ${runner}${effort === "max" ? " max" : ""}`;
            const known = promptCaps.get(capsKey) ?? caps;
            promptCaps.set(capsKey, known);
            if (capText(known) !== capText(caps)) throw new Error(`"${prompt}" has two caps in these presets: ${capText(known)} and ${capText(caps)}. Run the presets one at a time, or set --timeout and --budget.`);
            const cell = { prompt, variant, model, effort, rep, runner, caps };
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
for (const c of todo) console.log(`  · ${c.id}  (${capText(c.caps)})`);
if (opts.dryRun || todo.length === 0) process.exit(0);

for (const c of todo)
  for (const p of config.variants[c.variant].plugins)
    if (!existsSync(join(PLUGIN_DIR, p, ".claude-plugin", "plugin.json")) && !existsSync(join(PLUGIN_DIR, p, "skills")))
      throw new Error(`Plugin "${p}" is not set up. Run: npm run setup`);

const runners = {};
if (todo.some((c) => c.runner === "codex")) {
  const codex = findCodex();
  const login = spawnSync(codex.bin, ["login", "status"], { encoding: "utf8" });
  if (login.status !== 0) throw new Error(`Codex CLI is not signed in. Run login with the selected executable: ${codex.bin}`);
  const skills = new Map([...new Set(todo.filter((c) => c.runner === "codex").map((c) => c.variant))]
    .map((variant) => [variant, codexSkills(config.variants[variant], config)]));
  runners.codex = { ...codex, name: "Codex CLI", isolation: codexIsolation(), skills };
}
if (todo.some((c) => c.runner === "claude")) {
  const bin = findClaude();
  if (claudeSignedIn(bin) === false && !process.env.ANTHROPIC_API_KEY) {
    throw new Error(`Claude Code is not signed in. Run \`claude\` once and sign in in the browser, or run: ${bin} auth login`);
  }
  runners.claude = { bin, version: claudeVersion(bin), name: "Claude Code" };
}
for (const runner of Object.values(runners)) console.log(`${runner.name} ${runner.version} at ${runner.bin}\n`);

// ---------- sanitizing ----------
const HOME = homedir();
const pathForms = (p) => {
  const fwd = p.replace(/\\/g, "/");
  // Codex logs a quoted command line, so its paths are escaped twice once the event is JSON.
  return [...new Set([p, fwd, p.replace(/\\/g, "\\\\"), p.replace(/\\/g, "\\".repeat(4)), encodeURI("file:///" + fwd).replace("file:///", ""), fwd.replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`)])];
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
const SKIP_DIRS = new Set([".claude", ".agents", ".codex", "node_modules", ".git"]);
// taste-skill's QA loop keeps a Chrome profile and pools of downloaded candidate photos (~200 MB a run) that the page
// never uses; its reports and screenshots next to them are kept.
const SKIP_SCRATCH = /^\.taste-skill[\\/](chrome-[^\\/]*|cand\d*)$/;
const MAX_FILE = 20 * 1024 * 1024;
// A game or scene run keeps everything until it is captured and measured; public.mjs then moves away what its page does
// not load (docs/adr/0006). 100 MB is the most GitHub takes for one file.
const MAX_STAGE_FILE = 100 * 1024 * 1024;
const { rubrics } = loadRubrics();

function walk(dir, base = dir, acc = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name) || SKIP_SCRATCH.test(relative(base, full))) continue;
      if (existsSync(join(full, "Local State")) && existsSync(join(full, "Default", "Preferences"))) continue;
      walk(full, base, acc);
    }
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

// A page may load an npm package straight from node_modules (an import map to ./node_modules/three/…). The packages the
// output names are copied next to it, though they are not listed file by file.
function collectPackages(work, outDir, files) {
  const found = new Set();
  for (const f of files) {
    if (!f.path || !/\.(html?|m?js|css)$/i.test(f.path) || /\.config\.m?js$/i.test(f.path)) continue;
    const text = readFileSync(join(work, ...f.original.split("/")), "utf8");
    for (const [, name] of text.matchAll(/node_modules\/((?:@[\w.-]+\/)?\w[\w.-]*)\//g)) {
      // From the page's folder upwards, as its relative address would point.
      for (let dir = dirname(f.original); ; dir = dirname(dir)) {
        const rel = join(dir, "node_modules", ...name.split("/"));
        if (existsSync(join(work, rel))) { found.add(rel); break; }
        if (dir === "." || dir === dirname(dir)) break;
      }
    }
  }
  for (const rel of found) cpSync(join(work, rel), join(outDir, ...publicPath(rel).split("/")), { recursive: true, dereference: true });
  return [...found].map((rel) => `output/${publicPath(rel)}`).sort();
}

function collectOutputs(work, outDir, inputs = new Map(), maxFile = MAX_FILE) {
  const files = [];
  for (const rel of walk(work)) {
    if (inputs.has(rel) && inputs.get(rel) === sha(join(work, rel))) continue;
    const src = join(work, rel);
    const st = statSync(src);
    if (st.size > maxFile) { files.push({ path: null, original: rel.split(sep).join("/"), bytes: st.size, skipped: "too large" }); continue; }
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
    ...(cell.caps.maxBudgetUsd ? ["--max-budget-usd", String(cell.caps.maxBudgetUsd)] : []),
    "--append-system-prompt", r.appendSystemPrompt,
    "--allowed-tools", ...r.allowedTools,
    "--disallowed-tools", ...r.disallowedTools,
  ];
  for (const p of v.plugins) a.push("--plugin-dir", join(PLUGIN_DIR, p));
  return a;
}

function killTree(child) {
  if (!child.pid) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
  else child.kill("SIGKILL");
}

function clearRunDirectory(root, dir) {
  if (!existsSync(dir)) return;
  const target = realpathSync(dir);
  const rel = relative(realpathSync(root), target);
  if (!rel || isAbsolute(rel) || rel === ".." || rel.startsWith(`..${sep}`)) {
    throw new Error(`Run directory is outside ${root}: ${target}`);
  }
  rmSync(resolve(dir), { recursive: true, force: true });
}

async function runCell(cell) {
  const promptText = loadPrompt(cell.prompt);
  const variant = config.variants[cell.variant];
  const runner = runners[cell.runner];
  const isCodex = cell.runner === "codex";
  mkdirSync(WORK_DIR, { recursive: true });
  const work = isCodex ? mkdtempSync(join(WORK_DIR, `${cell.id}-`)) : join(WORK_DIR, cell.id);
  const published = join(RESULTS_DIR, cell.prompt, cell.id);
  const localResults = join(ROOT, "work", "codex-results", cell.prompt);
  if (isCodex) mkdirSync(localResults, { recursive: true });
  const resDir = isCodex ? mkdtempSync(join(localResults, `${cell.id}-`)) : published;
  if (!isCodex) {
    clearRunDirectory(WORK_DIR, work);
    clearRunDirectory(RESULTS_DIR, resDir);
  }
  mkdirSync(work, { recursive: true });
  const inputs = seedFixture(cell.prompt, work);
  mkdirSync(resDir, { recursive: true });

  const m = {
    id: cell.id, prompt: cell.prompt, variant: cell.variant, variantLabel: variant.label,
    invoke: variant.invoke ?? null, model: cell.model, modelId: config.models[cell.model], effort: cell.effort, rep: cell.rep,
    plugins: variant.plugins.map((p) => ({ id: p, repo: config.skills[p].repo, commit: config.skills[p].commit })),
    runner: cell.runner, caps: cell.caps, startedAt: new Date().toISOString(),
    skillsAvailable: [], skillCalls: [], toolCounts: {}, subagents: 0, rateLimited: false,
  };
  let cliArgs;
  let stdinPrompt;
  if (isCodex) {
    const skills = runner.skills.get(cell.variant);
    const { instruction, invocation } = stageCodexSkills(variant, skills, work);
    m.codexVersion = runner.version;
    m.codexInvoke = invocation;
    m.skillsAvailable = skills.map((s) => s.name);
    cliArgs = buildCodexArgs(cell, config, runner.isolation);
    stdinPrompt = [instruction, promptText].filter(Boolean).join("\n\n");
  } else {
    m.claudeVersion = runner.version;
    const settingsFile = join(WORK_DIR, `${cell.id}.settings.json`);
    writeFileSync(settingsFile, JSON.stringify(config.run.settings, null, 2));
    cliArgs = buildArgs(cell, promptText, settingsFile);
  }
  const rawFile = isCodex ? `${work}.raw.jsonl` : join(WORK_DIR, `${cell.id}.raw.jsonl`);
  const raw = createWriteStream(rawFile);
  const codex = isCodex ? codexEvents(m) : null;
  const started = Date.now();
  let buf = "";
  const results = [];
  let stderr = "";

  const handle = (line) => {
    if (!line.trim()) return;
    let ev;
    try { ev = JSON.parse(line); } catch { return; }
    if (codex) { codex.handle(ev); return; }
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
    if (ev.type === "result") results.push(ev);
  };

  // Keys of paid services a skill would use when it finds them: what one computer has must not change the runs.
  const inherited = Object.fromEntries(Object.entries(process.env).filter(([k]) => !config.run.withoutEnv.includes(k.toUpperCase())));
  const child = spawn(runner.bin, cliArgs, {
    cwd: work, stdio: [isCodex ? "pipe" : "ignore", "pipe", "pipe"],
    env: { ...inherited, ...(isCodex ? codexShellEnv() : { CLAUDE_CODE_DISABLE_TERMINAL_TITLE: "1" }) },
  });
  child.on("error", (error) => { stderr += error.message; });
  if (child.stdin) {
    child.stdin.on("error", (error) => { stderr += error.message; });
    child.stdin.end(stdinPrompt);
  }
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
  const timer = cell.caps.timeoutMinutes ? setTimeout(() => { timedOut = true; killTree(child); }, cell.caps.timeoutMinutes * 60_000) : null;
  const code = await new Promise((res) => child.on("close", res));
  clearTimeout(timer);
  handle(buf);
  await new Promise((res) => raw.end(res));

  m.finishedAt = new Date().toISOString();
  m.wallMs = Date.now() - started;
  m.exitCode = code;
  const result = results.at(-1);
  let response = "";
  let ok = result && !result.is_error && result.subtype === "success" && code === 0;
  let error = result?.subtype ? `result: ${result.subtype}. ` : "";
  if (result) {
    const all = sumResults(results);
    response = all.response;
    Object.assign(m, all.totals);
  }
  if (codex) {
    const report = codex.finish(code, stderr);
    response = report.response ?? "";
    ok = report.ok;
    error = report.error;
  }
  if (result || response) writeFileSync(join(resDir, "response.md"), scrub(response));
  m.status = ok ? "ok" : m.limit ? "limit" : timedOut ? "timeout" : "error";
  if (m.status !== "ok") m.error = scrub([error.trim(), stderr.trim().slice(-2000)].filter(Boolean).join("\n") || `exit code ${code}`);

  if (inputs.size) m.fixture = [...inputs.keys()].map((r) => r.split(sep).join("/"));
  const isStage = Boolean(stageOf(mediumOf(rubrics, cell.prompt)));
  m.files = collectOutputs(work, join(resDir, "output"), inputs, isStage ? MAX_STAGE_FILE : MAX_FILE);
  if (isStage) m.packages = collectPackages(work, join(resDir, "output"), m.files);
  m.primary = pickPrimary(m.files, response);
  if (isCodex && m.status === "ok" && !m.primary && existsSync(join(ROOT, "checks", `${cell.prompt}.json`))) {
    m.status = "error";
    m.error = scrub(["No HTML deliverable was generated.", stderr.trim().slice(-2000)].filter(Boolean).join("\n"));
  }
  for (const f of m.files) delete f.mtimeMs;

  const cleaned = readFileSync(rawFile, "utf8").split("\n").filter(Boolean).map((l) => {
    try {
      const ev = (isCodex ? cleanCodexEvent : cleanEvent)(JSON.parse(l));
      return ev && JSON.stringify(ev);
    } catch { return null; }
  }).filter(Boolean).join("\n");
  writeFileSync(join(resDir, "transcript.jsonl"), scrub(cleaned) + "\n");
  const commandArgs = cliArgs.map((arg) => arg.startsWith("skills.config=") ? "skills.config=[…]" : arg);
  const command = [cell.runner, ...commandArgs.map((x) => (/[\s"']/.test(x) ? JSON.stringify(x) : x))].join(" ");
  writeFileSync(join(resDir, "command.txt"), scrub(command + (stdinPrompt ? `\n\n[stdin]\n${stdinPrompt}` : "")) + "\n");
  writeFileSync(join(resDir, "meta.json"), JSON.stringify(m, null, 2));
  if (isCodex && m.status === "ok") {
    mkdirSync(dirname(published), { recursive: true });
    const previous = join(published, "meta.json");
    if (opts.force || !existsSync(previous) || JSON.parse(readFileSync(previous, "utf8")).status !== "ok") {
      clearRunDirectory(RESULTS_DIR, published);
      renameSync(resDir, published);
    }
  }
  return m;
}

// ---------- pool ----------
const fmtMin = (ms) => `${(ms / 60000).toFixed(1)}m`;
let next = 0;
let done = 0;
const summary = [];
const limitHits = new Set();
async function worker() {
  while (next < todo.length) {
    const cell = todo[next++];
    if (limitHits.has(cell.runner)) continue;
    console.log(`▶ start  ${cell.id}`);
    let m;
    try { m = await runCell(cell); }
    catch (e) { m = { id: cell.id, status: "crash", error: String(e?.stack ?? e) }; }
    done++;
    summary.push(m);
    const skills = m.skillCalls?.length ? ` skills=[${m.skillCalls.join(", ")}]` : "";
    const cost = m.costUsd == null ? "" : ` $${m.costUsd.toFixed(2)}`;
    console.log(`${m.status === "ok" ? "✔" : "✘"} ${m.status.padEnd(7)} ${cell.id}  ${m.wallMs ? fmtMin(m.wallMs) : ""}${cost} files=${m.files?.length ?? 0}${skills}  (${done}/${todo.length})`);
    if (m.status !== "ok") console.log(`    ${String(m.error).split("\n").slice(-3).join("\n    ")}`);
    if (m.status === "limit" && !limitHits.has(cell.runner)) {
      limitHits.add(cell.runner);
      const at = m.limit?.resetsAt ? new Date(m.limit.resetsAt).toLocaleString() : "unknown";
      console.log(`\n⏸ ${runners[cell.runner].name} usage limit (${m.limit?.type ?? "?"}) reached, reset: ${at}. Rerun the same command after the reset.`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(opts.concurrency, todo.length) }, worker));

const ok = summary.filter((m) => m.status === "ok").length;
const notStarted = todo.length - summary.length;
console.log(`\nDone: ${ok}/${summary.length} ok${notStarted ? `, ${notStarted} not started (usage limit)` : ""}. Next: npm run update`);
process.exit(ok === summary.length ? 0 : 1);
