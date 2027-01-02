#!/usr/bin/env node
// Run a prompt × variant × model × effort × mode matrix through Claude Code or Codex.
//
//   node scripts/run.mjs --preset standard
//   node scripts/run.mjs --preset gpt-pilot
//   node scripts/run.mjs --prompt diagram --variants baseline,archify --models opus,haiku --efforts high
//   node scripts/run.mjs --id my-prompt --text "…" --variants baseline,auto
//   node scripts/run.mjs --preset standard --repeat 2    a second run of each condition (at most 2)
//   node scripts/run.mjs --prompt game-runner-full --variants threejs-graphics --modes fss
//
// Mode fss sends the prompt, then one message per sub-skill of the variant (scripts/fss.mjs). Mode steps, with
// `--steps-of <variant>`, sends those messages without any skill.
//
// A run that a usage limit stops is kept: the same command continues it after the reset. --restart starts it over.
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
  appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import {
  PLUGIN_DIR, RESULTS_DIR, ROOT, WORK_DIR, claudeSignedIn, claudeVersion, pickPrimary, findClaude, list, listPrompts, loadConfig, loadPrompt, loadRubrics,
  carriesCost, mediumOf, parseArgs, runId, shortHash, sumResults,
} from "./lib.mjs";
import { MODES, hasFssSteps, messagesOf, modesOf } from "./fss.mjs";
import { stageOf } from "./stage.mjs";
import { buildCodexArgs, cleanCodexEvent, codexEvents, codexInstruction, codexIsolation, codexSession, codexShellEnv, codexSkills, codexText, copyCodexSkills, findCodex } from "./codex.mjs";

const args = parseArgs(process.argv.slice(2));
const config = loadConfig();
const { rubrics } = loadRubrics();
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
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 23).join("\n").replace(/^\/\/ ?/gm, ""));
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
      modes: list(args.modes) ?? ["basic"],
      stepsOf: args["steps-of"],
    }];

const ENTRY_KEYS = ["prompt", "variants", "models", "efforts", "modes", "stepsOf", "timeoutMinutes", "maxBudgetUsd"];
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
/** An FSS or step-prompt run needs a detailed prompt and a pack that has steps, and only an FSS run loads its skills. */
function checkMode(mode, variant, stepsOf, prompt) {
  if (!MODES.includes(mode)) throw new Error(`Unknown mode "${mode}". Known: ${MODES.join(", ")}`);
  if (!modesOf(prompt).includes(mode)) throw new Error(`Mode ${mode} runs only with a detailed prompt (<name>-full), not "${prompt}"`);
  if (mode === "fss" && !hasFssSteps(variant)) throw new Error(`"${variant}" has no FSS steps: add prompts/fss/${variant}.json`);
  if (mode !== "steps") return;
  if (config.variants[variant].plugins.length) throw new Error(`Mode steps loads no skill, so it runs only with a variant without plugins (baseline), not "${variant}"`);
  if (!stepsOf || !hasFssSteps(stepsOf)) throw new Error("Mode steps needs --steps-of (stepsOf in a preset): a variant in prompts/fss/");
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
          for (const mode of g.modes ?? ["basic"])
            for (let rep = 1; rep <= opts.repeat; rep++) {
              validatePromptId(prompt);
              if (!config.variants[variant]) throw new Error(`Unknown variant "${variant}"`);
              if (!config.models[model]) throw new Error(`Unknown model "${model}"`);
              if (!config.efforts.includes(effort)) throw new Error(`Unknown effort "${effort}"`);
              checkMode(mode, variant, g.stepsOf, prompt);
              const runner = config.models[model].startsWith("gpt-") ? "codex" : "claude";
              if (runner === "codex" && args.budget !== undefined) throw new Error("--budget is supported only by Claude Code.");
              const caps = capsOf(g, runner, effort);
              const capsKey = `${prompt} ${runner}${effort === "max" ? " max" : ""}${mode === "basic" ? "" : " steps"}`;
              const known = promptCaps.get(capsKey) ?? caps;
              promptCaps.set(capsKey, known);
              if (capText(known) !== capText(caps)) throw new Error(`"${prompt}" has two caps in these presets: ${capText(known)} and ${capText(caps)}. Run the presets one at a time, or set --timeout and --budget.`);
              const cell = { prompt, variant, model, effort, rep, mode, ...(mode === "steps" && { stepsOf: g.stepsOf }), runner, caps };
              cell.id = runId(cell);
              if (seenIds.has(cell.id)) continue;
              seenIds.add(cell.id);
              cell.messages = messagesOf(cell, loadPrompt(prompt), config, rubrics);
              cells.push(cell);
            }
}

// ---------- runs that a usage limit stopped ----------
// Until a stopped run is finished, its folder, its raw stream and this file stay in WORK_DIR, and the CLI keeps its
// conversation. The same command continues it, unless something it depends on has changed since. While a bench continues
// it, the file holds that bench's process id: no other bench takes the run, and if that one is killed the run starts over,
// because the file no longer says how far it got.
const pausedFile = (cell) => join(WORK_DIR, `${cell.id}.paused.json`);
const readPaused = (cell) => (existsSync(pausedFile(cell)) ? JSON.parse(readFileSync(pausedFile(cell), "utf8")) : null);
const conditionsOf = (cell) => {
  const { timeoutMinutes: _t, maxBudgetUsd: _b, concurrency: _c, ...run } = config.run;
  return shortHash(JSON.stringify([cell.messages, config.models[cell.model], cell.effort, config.variants[cell.variant].plugins.map((p) => config.skills[p].commit), run]));
};
/** Where Claude Code saved a conversation, or null. It keeps them in one folder per working folder. */
function claudeSession(id) {
  const projects = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
  if (!existsSync(projects)) return null;
  return readdirSync(projects).map((d) => join(projects, d, `${id}.jsonl`)).find((f) => existsSync(f)) ?? null;
}
function isAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}
/** The process id of another bench that is continuing this run now, or null. */
const takenBy = (cell) => {
  const pid = readPaused(cell)?.pid;
  return pid && pid !== process.pid && isAlive(pid) ? pid : null;
};
function pausedRun(cell) {
  const run = readPaused(cell);
  if (!run || args.restart) return null;
  const lost = run.pid ? "the bench that continued it was stopped"
    : run.conditions !== conditionsOf(cell) ? "its prompt, skills or settings have changed"
    : !existsSync(run.work) || !existsSync(`${run.work}.raw.jsonl`) ? "its folder is gone"
    : !run.session || !(cell.runner === "claude" ? claudeSession : codexSession)(run.session) ? "its conversation is gone" : null;
  if (lost) console.log(`${cell.id} was stopped by a usage limit but cannot continue (${lost}): it starts over.`);
  return lost ? null : run;
}
/** Removes the conversation of a run that is finished or starts over, so that no later run can read it. */
function forgetRun(cell, run) {
  if (run?.session && cell.runner === "claude") {
    const file = claudeSession(run.session);
    if (file) { rmSync(file, { force: true }); rmSync(file.replace(/\.jsonl$/, ""), { recursive: true, force: true }); }
  } else if (run?.session) spawnSync(runners.codex.bin, ["delete", "--force", run.session], { encoding: "utf8" });
  rmSync(pausedFile(cell), { force: true });
}

const taken = cells.filter((c) => {
  const pid = takenBy(c);
  if (pid) console.log(`${c.id} is skipped: another bench (process ${pid}) is continuing it. If that is not a bench, delete ${pausedFile(c)}`);
  return pid;
});
const todo = cells.filter((c) => {
  if (taken.includes(c)) return false;
  c.paused = pausedRun(c);
  if (opts.force || c.paused) return true;
  const meta = join(RESULTS_DIR, c.prompt, c.id, "meta.json");
  return !(existsSync(meta) && JSON.parse(readFileSync(meta, "utf8")).status === "ok");
});

console.log(`${cells.length} runs in matrix, ${todo.length} to do (${cells.length - todo.length - taken.length} already have results; --force to redo).`);
for (const c of todo) {
  const n = c.messages.length;
  console.log(`  · ${c.id}  (${[capText(c.caps), n > 1 && `${n} messages`, c.paused && `continues${n > 1 ? ` at message ${c.paused.at + 1}` : ""}`].filter(Boolean).join(", ")})`);
}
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

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Claude Code tells the model the address of the signed-in account, and the summary it writes when a long run fills the
// context can repeat it. Only the addresses of accounts that made the run are replaced: a page may show made-up ones.
function accountEmail() {
  try {
    const file = join(process.env.CLAUDE_CONFIG_DIR || HOME, ".claude.json");
    return JSON.parse(readFileSync(file, "utf8")).oauthAccount?.emailAddress || null;
  } catch { return null; } // signed in with an API key, or not at all
}
const accounts = new Set();
/** Notes who is signed in now. The run keeps the list, because it may be continued after the user changes accounts. */
function noteAccount(run) {
  for (const email of [...(run.accounts ?? []), accountEmail()]) if (email) accounts.add(email);
  run.accounts = [...accounts];
}

// No word boundaries: in a transcript an address can follow the letter of an escape, as in "\\nme@example.com".
function scrub(text) {
  let out = text;
  for (const [from, to] of REPLACEMENTS) out = out.split(from).join(to);
  for (const email of accounts) out = out.replace(new RegExp(escapeRe(email).replace("@", "(@|%40)"), "gi"), "[email]");
  return out.replace(new RegExp(`([\\\\/])${escapeRe(HOME.split(sep).pop())}([\\\\/])`, "g"), "$1user$2");
}
/** The model may also search its files for the name alone, without the digits at its end. */
function scrubTranscript(text) {
  let out = scrub(text);
  for (const email of accounts) {
    const name = email.split("@")[0].replace(/\d+$/, "");
    if (name.length < 8) continue; // could be a word
    // The same name on GitHub is not an address, and links to this repository contain it.
    out = out.replace(new RegExp(`(?<!github\\.com[/:])${escapeRe(name)}(?!\\d*\\.github\\.io)\\d*`, "gi"), "[email]");
  }
  return out;
}

const TEXT_EXT = new Set([".html", ".htm", ".md", ".json", ".css", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".glsl", ".py", ".sh", ".svg", ".txt", ".csv", ".yaml", ".yml"]);
const SKIP_DIRS = new Set([".claude", ".agents", ".codex", "node_modules", ".git"]);
// taste-skill's QA loop keeps a Chrome profile and pools of downloaded candidate photos (~200 MB a run) that the page
// never uses; its reports and screenshots next to them are kept.
const SKIP_SCRATCH = /^\.taste-skill[\\/](chrome-[^\\/]*|cand\d*)$/;
const MAX_FILE = 20 * 1024 * 1024;
// A game or scene run keeps everything until it is captured and measured; public.mjs then moves away what its page does
// not load (docs/adr/0006). 100 MB is the most GitHub takes for one file.
const MAX_STAGE_FILE = 100 * 1024 * 1024;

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

// Where a process of a run with several messages starts in its transcript, and where any run continued after a usage limit.
const markLine = ({ at, many, continued }) => (many || continued ? { type: "bench", message: at + 1, ...(continued && { continued }) } : null);

// ---------- one run ----------
const CONTINUE = "사용 한도 때문에 작업이 중간에 멈췄어. 한도가 풀렸으니 멈춘 곳부터 이어서 그 요청을 끝내줘.";

/** A message (scripts/fss.mjs) as Claude Code gets it: its skill as a slash command in front. */
const claudeText = (msg) => [msg.skill && `/${msg.skill}`, msg.args, msg.text].filter(Boolean).join(" ");

/** `text` is the message of a run that has only one; the others come over stdin. `budget` is what is left of the cap. */
function buildArgs(cell, { text, session, continued, budget }, settingsFile) {
  const v = config.variants[cell.variant];
  const r = config.run;
  const a = [
    "-p", ...(text == null ? ["--input-format", "stream-json", "--replay-user-messages"] : [text]),
    "--model", config.models[cell.model],
    "--effort", cell.effort,
    "--output-format", "stream-json", "--verbose",
    continued ? "--resume" : "--session-id", session,
    "--setting-sources", "project",
    "--strict-mcp-config",
    "--settings", settingsFile,
    "--permission-mode", "acceptEdits",
    "--permission-prompts", "none",
    ...(budget ? ["--max-budget-usd", String(budget)] : []),
    "--append-system-prompt", r.appendSystemPrompt,
    "--allowed-tools", ...r.allowedTools,
    "--disallowed-tools", ...r.disallowedTools,
  ];
  for (const p of v.plugins) a.push("--plugin-dir", join(PLUGIN_DIR, p));
  return a;
}

/** Reads the stream of a Claude Code run: what its meta.json counts, and which message each result answers. */
function claudeEvents(m, count) {
  let at = 0;
  let from = 0;
  let ids = [];
  const heard = new Set();
  const segments = []; // the result events of each process
  const answers = Array.from({ length: count }, () => []);
  const steps = answers.map(() => ({ durationMs: 0, costUsd: 0, numTurns: 0, output: 0 }));
  return {
    at: () => at,
    heard: (id) => heard.has(id),
    cost: () => steps.reduce((n, s) => n + s.costUsd, 0),
    answers: () => answers.map((xs) => xs.filter((x, i) => !x.error || i === xs.length - 1).map((x) => x.text).filter(Boolean).join("\n\n")),
    steps: () => steps,
    handle(ev) {
      if (ev.type === "bench") {
        ({ at, ids } = ev);
        from = at;
        segments.push([]);
        m.rateLimited = false;
        delete m.limit;
      }
      if (ev.type === "system" && ev.subtype === "init") {
        m.skillsAvailable = ev.skills ?? [];
        m.modelResolved = ev.model;
        m.pluginsLoaded = (ev.plugins ?? []).filter((p) => p.path !== "builtin").map((p) => `${p.name}@${p.version ?? "?"}`);
      }
      // The CLI repeats each message as it starts on it. It repeats the notices of its background tasks too: only ours have a known id.
      if (ev.type === "user" && ev.isReplay && ids.includes(ev.uuid)) {
        heard.add(ev.uuid);
        at = from + ids.indexOf(ev.uuid);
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
      if (ev.type === "result") {
        // The total so far: of this process, or of the one before it when this one counts on from there.
        const earlier = segments.slice(0, -1).flat().at(-1);
        const before = (segments.at(-1).at(-1) ?? (carriesCost(earlier, ev) ? earlier : null))?.total_cost_usd ?? 0;
        segments.at(-1).push(ev);
        const s = steps[at];
        s.durationMs += ev.duration_ms ?? 0;
        s.costUsd += (ev.total_cost_usd ?? before) - before;
        s.numTurns += ev.num_turns ?? 0;
        s.output += ev.usage?.output_tokens ?? 0;
        answers[at].push({ text: String(ev.result ?? "").trim(), error: Boolean(ev.is_error) });
      }
    },
    finish(code) {
      const last = segments.at(-1).at(-1);
      if (segments.flat().length) Object.assign(m, sumResults(segments));
      return { ok: Boolean(last) && !last.is_error && last.subtype === "success" && code === 0, error: last?.subtype ? `result: ${last.subtype}. ` : "" };
    },
  };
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

/** One CLI process. `line` gets each line it prints; `open` gets its stdin, which is closed when there is none. */
function launch(bin, cliArgs, { cwd, env, timeoutMs, line, open }) {
  const child = spawn(bin, cliArgs, { cwd, env, stdio: [open ? "pipe" : "ignore", "pipe", "pipe"] });
  let buf = "";
  let stderr = "";
  let timedOut = false;
  child.on("error", (error) => { stderr += error.message; });
  if (open) {
    child.stdin.on("error", (error) => { stderr += error.message; });
    open(child.stdin);
  }
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1); }
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (d) => { stderr += d; });
  const timer = timeoutMs ? setTimeout(() => { timedOut = true; killTree(child); }, timeoutMs) : null;
  return new Promise((done) => child.on("close", (code) => {
    clearTimeout(timer);
    line(buf);
    done({ code, stderr, timedOut });
  }));
}

/** A run from its first message: an empty folder with the prompt's inputs, and for Codex the variant's skills. */
function newRun(cell) {
  forgetRun(cell, readPaused(cell));
  const isCodex = cell.runner === "codex";
  const work = isCodex ? mkdtempSync(join(WORK_DIR, `${cell.id}-`)) : join(WORK_DIR, cell.id);
  if (!isCodex) clearRunDirectory(WORK_DIR, work);
  mkdirSync(work, { recursive: true });
  const inputs = [...seedFixture(cell.prompt, work)];
  if (isCodex) copyCodexSkills(runners.codex.skills.get(cell.variant), join(work, ".agents", "skills"));
  writeFileSync(`${work}.raw.jsonl`, "");
  return { conditions: conditionsOf(cell), work, inputs, session: isCodex ? null : randomUUID(), at: 0, startedAt: new Date().toISOString(), wallMs: 0, command: null, pauses: [], force: opts.force };
}

async function runCell(cell) {
  const variant = config.variants[cell.variant];
  const runner = runners[cell.runner];
  const isCodex = cell.runner === "codex";
  const { messages } = cell;
  const many = messages.length > 1;
  mkdirSync(WORK_DIR, { recursive: true });
  if (cell.paused) {
    const now = readPaused(cell);
    if (!now || now.pid) throw new Error("Another bench has continued this run since this one started.");
    writeFileSync(pausedFile(cell), JSON.stringify({ ...now, pid: process.pid }, null, 2));
  }
  const run = cell.paused ?? newRun(cell);
  noteAccount(run);
  const { work } = run;
  const rawFile = `${work}.raw.jsonl`;

  const m = {
    id: cell.id, prompt: cell.prompt, variant: cell.variant, variantLabel: variant.label, mode: cell.mode, stepsOf: cell.stepsOf,
    invoke: messages[0].skill, model: cell.model, modelId: config.models[cell.model], effort: cell.effort, rep: cell.rep,
    plugins: variant.plugins.map((p) => ({ id: p, repo: config.skills[p].repo, commit: config.skills[p].commit })),
    runner: cell.runner, caps: cell.caps, startedAt: run.startedAt,
    skillsAvailable: [], skillCalls: [], toolCounts: {}, subagents: 0, rateLimited: false,
  };
  const skills = isCodex ? runner.skills.get(cell.variant) : [];
  if (isCodex) {
    m.codexVersion = runner.version;
    m.codexInvoke = codexInstruction(messages[0], skills, work).invocation;
    m.skillsAvailable = skills.map((s) => s.name);
  } else m.claudeVersion = runner.version;

  const track = isCodex ? codexEvents(m, messages.length) : claudeEvents(m, messages.length);
  // Every line goes to the raw file first: a run that continues reads it again to count what it did before.
  const feed = (text) => {
    if (!text.trim()) return null;
    let ev;
    try { ev = JSON.parse(text); } catch { return null; }
    track.handle(ev);
    return ev;
  };
  const line = (text) => { appendFileSync(rawFile, `${text}\n`); return feed(text); };
  const mark = (o) => line(JSON.stringify({ type: "bench", ...o }));
  if (cell.paused) for (const text of readFileSync(rawFile, "utf8").split("\n")) feed(text);

  // Keys of paid services a skill would use when it finds them: what one computer has must not change the runs.
  const inherited = Object.fromEntries(Object.entries(process.env).filter(([k]) => !config.run.withoutEnv.includes(k.toUpperCase())));
  const env = { ...inherited, ...(isCodex ? codexShellEnv() : { CLAUDE_CODE_DISABLE_TERMINAL_TITLE: "1" }) };
  const step = async (bin, cliArgs, io) => {
    run.command ??= cliArgs;
    const started = Date.now();
    const left = cell.caps.timeoutMinutes ? Math.max(1000, cell.caps.timeoutMinutes * 60_000 - run.wallMs) : 0;
    const end = await launch(bin, cliArgs, { cwd: work, env, timeoutMs: left, line, ...io });
    const ms = Date.now() - started;
    run.wallMs += ms;
    if (isCodex) mark({ ms });
    return { ...end, ...track.finish(end.code, end.stderr) };
  };

  /** Claude Code: one process takes all the messages that are left, each when the one before it is answered. */
  async function claudeProcess(continued) {
    const settingsFile = join(WORK_DIR, `${cell.id}.settings.json`);
    writeFileSync(settingsFile, JSON.stringify(config.run.settings, null, 2));
    const texts = messages.slice(run.at).map(claudeText);
    if (continued) texts[0] = CONTINUE;
    const ids = texts.map(() => randomUUID());
    const budget = cell.caps.maxBudgetUsd ? Math.max(0.01, Math.round((cell.caps.maxBudgetUsd - track.cost()) * 100) / 100) : 0;
    const cliArgs = buildArgs(cell, { text: many ? null : texts[0], session: run.session, continued, budget }, settingsFile);
    mark({ at: run.at, many, continued, ids });
    if (!many) return step(runner.bin, cliArgs, {});
    let stdin;
    let sent = 0;
    const next = () => {
      if (sent < texts.length) { stdin.write(`${JSON.stringify({ type: "user", uuid: ids[sent], message: { role: "user", content: texts[sent] } })}\n`); sent++; }
      else if (!stdin.writableEnded) stdin.end();
    };
    return step(runner.bin, cliArgs, {
      open: (s) => { stdin = s; next(); },
      line: (text) => {
        const ev = line(text);
        if (ev?.type !== "result") return;
        if (ev.is_error || ev.subtype !== "success") { if (!stdin.writableEnded) stdin.end(); }
        // A background task can end after we sent the next message: its result does not answer that message.
        else if (track.heard(ids[sent - 1])) next();
      },
    });
  }

  /** Codex: `codex exec` takes one message, so each has a process that continues the same conversation. */
  async function codexProcesses(continued) {
    for (let at = run.at; ; at++) {
      const goOn = continued && at === run.at;
      const input = goOn ? CONTINUE : codexText(messages[at], skills, work);
      mark({ at, many, continued: goOn });
      const end = await step(runner.bin, buildCodexArgs(cell, config, runner.isolation, run.session), { open: (s) => s.end(input) });
      run.session = track.session();
      if (!end.ok || at === messages.length - 1) return end;
    }
  }

  const end = await (isCodex ? codexProcesses : claudeProcess)(Boolean(cell.paused));
  noteAccount(run); // the account can change while a long run is going
  const at = track.at();
  const ok = end.ok && at === messages.length - 1;
  m.finishedAt = new Date().toISOString();
  m.wallMs = run.wallMs;
  m.exitCode = end.code;
  m.status = ok ? "ok" : m.limit ? "limit" : end.timedOut ? "timeout" : "error";
  if (!ok) m.error = scrub([end.error.trim(), end.stderr.trim().slice(-2000)].filter(Boolean).join("\n") || `exit code ${end.code}`);
  if (m.status === "limit") {
    // Nothing goes to the results until the run is finished.
    const pause = { at: m.finishedAt, message: at + 1, ...m.limit, version: runner.version };
    writeFileSync(pausedFile(cell), JSON.stringify({ ...run, at, status: "limit", pauses: [...run.pauses, pause] }, null, 2));
    return { ...m, at, of: messages.length };
  }
  if (run.pauses.length) m.pauses = run.pauses;

  const published = join(RESULTS_DIR, cell.prompt, cell.id);
  const localResults = join(ROOT, "work", "codex-results", cell.prompt);
  if (isCodex) mkdirSync(localResults, { recursive: true });
  const resDir = isCodex ? mkdtempSync(join(localResults, `${cell.id}-`)) : published;
  if (!isCodex) clearRunDirectory(RESULTS_DIR, resDir);
  mkdirSync(resDir, { recursive: true });

  if (many) m.steps = messages.map(({ skill, ref, focus, text }, i) => ({ skill, ref, focus, text, ...track.steps()[i], ...(track.steps()[i].costUsd != null && { costUsd: Number(track.steps()[i].costUsd.toFixed(6)) }) }));
  const answers = track.answers();
  const title = (msg, i) => `## ${i + 1}. ${[msg.skill && `/${msg.skill}`, msg.ref, msg.focus].filter(Boolean).join(" · ") || "프롬프트"}`;
  const response = many ? messages.map((msg, i) => answers[i] && `${title(msg, i)}\n\n${answers[i]}`).filter(Boolean).join("\n\n") : answers[0];
  if (response) writeFileSync(join(resDir, "response.md"), scrub(response));

  const inputs = new Map(run.inputs);
  if (inputs.size) m.fixture = [...inputs.keys()].map((r) => r.split(sep).join("/"));
  const isStage = Boolean(stageOf(mediumOf(rubrics, cell.prompt)));
  m.files = collectOutputs(work, join(resDir, "output"), inputs, isStage ? MAX_STAGE_FILE : MAX_FILE);
  if (isStage) m.packages = collectPackages(work, join(resDir, "output"), m.files);
  m.primary = pickPrimary(m.files, response);
  if (isCodex && m.status === "ok" && !m.primary && existsSync(join(ROOT, "checks", `${cell.prompt}.json`))) {
    m.status = "error";
    m.error = scrub(["No HTML deliverable was generated.", end.stderr.trim().slice(-2000)].filter(Boolean).join("\n"));
  }
  for (const f of m.files) delete f.mtimeMs;

  const cleaned = readFileSync(rawFile, "utf8").split("\n").filter(Boolean).map((l) => {
    try {
      const raw = JSON.parse(l);
      const ev = raw.type === "bench" ? markLine(raw) : (isCodex ? cleanCodexEvent : cleanEvent)(raw);
      return ev && JSON.stringify(ev);
    } catch { return null; }
  }).filter(Boolean).join("\n");
  writeFileSync(join(resDir, "transcript.jsonl"), scrubTranscript(cleaned) + "\n");
  const commandArgs = run.command.map((arg) => arg.startsWith("skills.config=") ? "skills.config=[…]" : arg);
  const command = [cell.runner, ...commandArgs.map((x) => (/[\s"']/.test(x) ? JSON.stringify(x) : x))].join(" ");
  const said = messages.map((msg) => (isCodex ? codexText(msg, skills, work) : claudeText(msg)));
  const stdinText = many ? said.map((t, i) => `[message ${i + 1}]\n${t}`).join("\n\n") : isCodex ? `[stdin]\n${said[0]}` : "";
  writeFileSync(join(resDir, "command.txt"), scrub(command + (stdinText && `\n\n${stdinText}`)) + "\n");
  writeFileSync(join(resDir, "meta.json"), JSON.stringify(m, null, 2));
  if (isCodex && m.status === "ok") {
    mkdirSync(dirname(published), { recursive: true });
    const previous = join(published, "meta.json");
    if (opts.force || run.force || !existsSync(previous) || JSON.parse(readFileSync(previous, "utf8")).status !== "ok") {
      clearRunDirectory(RESULTS_DIR, published);
      renameSync(resDir, published);
    }
  }
  forgetRun(cell, run);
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
    if (m.status === "limit") console.log(`    kept${m.of > 1 ? ` at message ${m.at + 1} of ${m.of}` : ""}: the same command continues it`);
    else if (m.status !== "ok") console.log(`    ${String(m.error).split("\n").slice(-3).join("\n    ")}`);
    if (m.status === "limit" && !limitHits.has(cell.runner)) {
      limitHits.add(cell.runner);
      const at = m.limit?.resetsAt ? new Date(m.limit.resetsAt).toLocaleString() : "unknown";
      console.log(`\n⏸ ${runners[cell.runner].name} usage limit (${m.limit?.type ?? "?"}) reached, reset: ${at}. Rerun the same command after the reset: stopped runs continue where they stopped.`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(opts.concurrency, todo.length) }, worker));

const ok = summary.filter((m) => m.status === "ok").length;
const notStarted = todo.length - summary.length;
console.log(`\nDone: ${ok}/${summary.length} ok${notStarted ? `, ${notStarted} not started (usage limit)` : ""}. Next: npm run update`);
process.exit(ok === summary.length ? 0 : 1);
