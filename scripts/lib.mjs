import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const CACHE = join(ROOT, ".cache");
export const SRC_DIR = join(CACHE, "src");
export const PLUGIN_DIR = join(CACHE, "plugins");
// Runs execute outside the repo so a run cannot read other runs' results or this harness.
export const WORK_DIR = process.env.BENCH_WORK_DIR || join(tmpdir(), "design-skill-bench");
export const PROMPT_DIR = join(ROOT, "prompts");
export const RESULTS_DIR = join(ROOT, "docs", "results");

export function loadConfig() {
  return JSON.parse(readFileSync(join(ROOT, "bench.config.json"), "utf8"));
}

export function loadPrompt(id) {
  const file = join(PROMPT_DIR, `${id}.md`);
  if (!existsSync(file)) throw new Error(`Prompt "${id}" not found: add prompts/${id}.md`);
  return readFileSync(file, "utf8").trim();
}

export function listPrompts() {
  return readdirSync(PROMPT_DIR).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
}

/** Locate the Claude Code CLI: $CLAUDE_BIN, then PATH, then the binary bundled with the VS Code extension. */
export function findClaude() {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const which = spawnSync(process.platform === "win32" ? "where" : "which", ["claude"], { encoding: "utf8" });
  if (which.status === 0) {
    const first = which.stdout.split(/\r?\n/).find(Boolean);
    if (first) return first.trim();
  }
  for (const base of [join(homedir(), ".vscode", "extensions"), join(homedir(), ".cursor", "extensions")]) {
    if (!existsSync(base)) continue;
    const dirs = readdirSync(base)
      .filter((d) => d.startsWith("anthropic.claude-code-"))
      .map((d) => join(base, d))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
    for (const d of dirs) {
      const exe = join(d, "resources", "native-binary", process.platform === "win32" ? "claude.exe" : "claude");
      if (existsSync(exe)) return exe;
    }
  }
  throw new Error("Claude Code CLI not found. Install it or set CLAUDE_BIN to its path.");
}

export function claudeVersion(bin) {
  const r = spawnSync(bin, ["--version"], { encoding: "utf8" });
  return (r.stdout || "").trim().split(" ")[0] || "unknown";
}

/** Parse `--key value` and `--flag` arguments; comma lists become arrays. */
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) { out._.push(a); continue; }
    const [k, inline] = a.slice(2).split("=", 2);
    const next = argv[i + 1];
    if (inline !== undefined) out[k] = inline;
    else if (next !== undefined && !next.startsWith("--")) { out[k] = next; i++; }
    else out[k] = true;
  }
  return out;
}

export const list = (v) => (v === undefined || v === true ? undefined : String(v).split(",").map((s) => s.trim()).filter(Boolean));

export function runId({ prompt, variant, model, effort, rep }) {
  return [prompt, variant, model, effort].join("__") + (rep > 1 ? `__r${rep}` : "");
}

/** HTML a skill writes for its own QA (visual checks, previews, gate renders), not the deliverable. */
export const AUX_HTML = /(visual-check|preview|review-\d|[./-]check\.html|snapshot|\/gate\/)/i;

/**
 * Choose the deliverable to show first: the HTML the model named in its final reply, then files that are not
 * a skill's QA by-products, then index.html, then the newest.
 */
export function pickPrimary(files, response = "") {
  const html = files.filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path));
  if (!html.length) return null;
  const said = response.replace(/\\/g, "/");
  const score = (f) => {
    const base = f.original.split("/").pop();
    return (said.includes(f.original) ? 8 : said.includes(base) ? 4 : 0) + (AUX_HTML.test(f.original) ? 0 : 2) + (/^index\.html?$/i.test(base) ? 1 : 0);
  };
  return html
    .map((f, i) => ({ f, s: score(f), t: f.mtimeMs ?? -i }))
    .sort((a, b) => b.s - a.s || b.t - a.t)[0].f.path;
}
