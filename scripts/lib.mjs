import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const CACHE = join(ROOT, ".cache");
export const SRC_DIR = join(CACHE, "src");
export const PLUGIN_DIR = join(CACHE, "plugins");
// npm run setup registers the plugins above as this local marketplace, and the same skills for Codex here.
export const MARKETPLACE = "design-skill-combo";
export const CODEX_SKILLS_DIR = join(ROOT, ".agents", "skills", "design-skill-combo");
// Runs execute outside the repo so a run cannot read other runs' results or this harness.
export const WORK_DIR = process.env.BENCH_WORK_DIR || join(tmpdir(), "design-skill-bench");
export const PROMPT_DIR = join(ROOT, "prompts");
export const RESULTS_DIR = join(ROOT, "docs", "results");

export function loadConfig() {
  return JSON.parse(readFileSync(join(ROOT, "bench.config.json"), "utf8"));
}

/** evals/rubrics.json: one entry per category, with its rubric and anchors where the category is scored (see GLOSSARY.md). */
export function loadRubrics() {
  const f = join(ROOT, "evals", "rubrics.json");
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { rubrics: [] };
}

/**
 * The medium of a rubric's prompts: which gallery page they live on (docs/media.js) and how their results are captured.
 * A rubric names it as `medium`; the rubrics from before the field say it through `deck` (slides) or not at all (web),
 * because adding the field to them would mark every one of their evaluations stale (docs/adr/0008).
 */
export const rubricMedium = (rub) => rub?.medium ?? (rub?.deck ? "slides" : "web");
export const mediaOf = (rubrics) => [...new Set(rubrics.map(rubricMedium))];
export const mediumOf = (rubrics, prompt) => rubricMedium(rubrics.find((r) => r.prompts.includes(prompt)));

// An evaluation records these hashes; when one no longer matches, the run waits for a new evaluation.
export const shortHash = (x) => createHash("sha1").update(x).digest("hex").slice(0, 12);
export const rubricHash = (rubric) => shortHash(JSON.stringify(rubric));
const lineEnds = (page, end) => Buffer.from(page.toString("latin1").replace(/\r?\n/g, end), "latin1");
/** A page's hash with its line ends as LF: a Windows checkout may turn them into CRLF, and that is the same page. */
export const pageHash = (page) => shortHash(lineEnds(page, "\n"));
/** Also accepts the hash of the page's own bytes, which evaluations recorded until 2026-12-25. */
export const samePage = (hash, page) => hash === pageHash(page) || hash === shortHash(page) || hash === shortHash(lineEnds(page, "\r\n"));

export function loadPrompt(id) {
  const file = join(PROMPT_DIR, `${id}.md`);
  if (!existsSync(file)) throw new Error(`Prompt "${id}" not found: add prompts/${id}.md`);
  // A Windows checkout may have CRLF; every run must get the same prompt bytes.
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n").trim();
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

/** Run git in a skill checkout under .cache/src. The folder is trusted for this one command, so a checkout
 * created by another OS user (a sandbox, for one) works without changing your global git config. */
export function gitCache(cwd, ...args) {
  return spawnSync("git", ["-c", `safe.directory=${cwd.replace(/\\/g, "/")}`, ...args], { cwd, encoding: "utf8" });
}

/** Ask Claude Code whether it is signed in: true, false, or null when this CLI version cannot say. */
export function claudeSignedIn(bin) {
  const r = spawnSync(bin, ["auth", "status", "--json"], { encoding: "utf8" });
  try {
    const status = JSON.parse(r.stdout);
    return typeof status.loggedIn === "boolean" ? status.loggedIn : null;
  } catch {
    return null;
  }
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

const USAGE = { input: "input_tokens", output: "output_tokens", cacheRead: "cache_read_input_tokens", cacheWrite: "cache_creation_input_tokens" };
/**
 * Whether a process that continues a conversation counts on from the cost of the process before it. Claude Code does
 * after a process that ended by itself, and starts at 0 after one that was killed (checked with 2.1.351).
 * `last` is the last result event before, `first` the first one after.
 */
export function carriesCost(last, first) {
  if (!last || !first || !(first.total_cost_usd >= last.total_cost_usd)) return false;
  return Object.entries(last.modelUsage ?? {}).every(([model, u]) =>
    ["inputTokens", "outputTokens", "cacheReadInputTokens", "cacheCreationInputTokens"].every((k) => (first.modelUsage?.[model]?.[k] ?? 0) >= (u[k] ?? 0)));
}

/**
 * What the result events of one Claude Code run add up to, for its meta.json. `segments` has a list of result events for
 * each process of the run: one, and one more for each time it continued after a usage limit. A background task that ends
 * after the answer starts another turn, which ends with a result event of its own. Time, turns and tokens are counted per
 * event; cost, API time and `modelUsage` run on within a process, and into the next one (carriesCost), so the last event
 * before they start again has the total.
 */
export function sumResults(segments) {
  const all = segments.flat(), ended = segments.filter((r) => r.length);
  const lasts = ended.filter((r, i) => !carriesCost(r.at(-1), ended[i + 1]?.[0])).map((r) => r.at(-1));
  const sum = (events, f) => events.reduce((n, r) => n + (f(r) ?? 0), 0);
  let modelUsage = lasts.at(-1).modelUsage ?? null;
  if (lasts.length > 1) {
    modelUsage = {};
    for (const [model, u] of lasts.flatMap((r) => Object.entries(r.modelUsage ?? {}))) {
      const m = modelUsage[model] ??= {};
      // contextWindow and maxOutputTokens describe the model; everything else counts up.
      for (const [k, v] of Object.entries(u)) m[k] = typeof v === "number" && !/^(contextWindow|maxOutputTokens)$/.test(k) ? (m[k] ?? 0) + v : v;
    }
  }
  return {
    durationMs: sum(all, (r) => r.duration_ms), durationApiMs: sum(lasts, (r) => r.duration_api_ms), numTurns: sum(all, (r) => r.num_turns), costUsd: sum(lasts, (r) => r.total_cost_usd),
    usage: Object.fromEntries(Object.entries(USAGE).map(([k, f]) => [k, sum(all, (r) => r.usage?.[f])])),
    modelUsage, resultSubtype: all.at(-1).subtype,
  };
}

export const list = (v) => (v === undefined || v === true ? undefined : String(v).split(",").map((s) => s.trim()).filter(Boolean));

export function runId({ prompt, variant, model, effort, rep, mode = "basic", stepsOf }) {
  const how = mode === "basic" ? "" : mode === "steps" ? `__steps-${stepsOf}` : `__${mode}`;
  return [prompt, variant, model, effort].join("__") + how + (rep > 1 ? `__r${rep}` : "");
}

/**
 * HTML a skill writes for its own QA (visual checks, previews, gate renders) or copies from its kit (taste-skill's
 * `assets/starter.html`, its `.taste-skill/` working folder), not the deliverable.
 */
export const AUX_HTML = /(visual-check|preview|review-\d|[./-]check\.html|snapshot|\/gate\/|(^|\/)(\.|dot-)taste-skill\/|(^|\/)assets\/.+\.html?$)/i;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif",
  ".md": "text/plain; charset=utf-8", ".jsonl": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2", ".woff": "font/woff", ".mp4": "video/mp4", ".webm": "video/webm", ".wasm": "application/wasm",
  ".gltf": "model/gltf+json", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav",
};

/**
 * Serve a folder over http on 127.0.0.1 (port 0 picks a free one). Pages that load ES modules or fetch files do not
 * work from file://, so the gallery and the screenshot/check scripts open results through this.
 */
export function serveStatic(dir, port = 0) {
  const server = createServer((req, res) => {
    const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([\\/])+/, "");
    if (p.includes("..")) { res.writeHead(400).end(); return; }
    let file = join(dir, p);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) { res.writeHead(404).end("not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ server, url: `http://127.0.0.1:${server.address().port}/` })));
}

/**
 * Open a page in a browser context of its own, closed with the page. Every run is served from the same origin, so in
 * a shared context one run's localStorage (a deck's saved slide, a theme switch) reaches the next run that uses the
 * same key: two decks saved their position as 'hankki-townhall-2026h2', and the second opened on the first's last slide.
 */
export async function isolatedPage(browser, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.once("close", () => context.close().catch(() => {}));
  return page;
}

/**
 * Choose the deliverable to show first: the HTML the model named in its final reply, then files that are not
 * a skill's QA by-products, then index.html, then the newest. A built dist/index.html comes before the index.html beside
 * that folder, which is its source and does not run without the build tool. `keep` (the page chosen earlier) wins a tie: run.mjs
 * drops the file times after choosing, so a later re-pick could otherwise only break the tie by list order.
 */
export function pickPrimary(files, response = "", keep = null) {
  const html = files.filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path));
  if (!html.length) return null;
  const said = response.replace(/\\/g, "/");
  const originals = new Set(html.map((f) => f.original));
  const built = (f) => /(^|\/)(dist|build)\/index\.html$/i.test(f.original) && originals.has(f.original.replace(/(dist|build)\/index\.html$/i, "index.html"));
  const score = (f) => {
    const base = f.original.split("/").pop();
    return (said.includes(f.original) ? 8 : said.includes(base) ? 4 : 0) + (AUX_HTML.test(f.original) ? 0 : 2) + (/^index\.html?$/i.test(base) ? 1 : 0) + (built(f) ? 5 : 0);
  };
  return html
    .map((f, i) => ({ f, s: score(f), t: f.mtimeMs ?? -i }))
    .sort((a, b) => b.s - a.s || (b.f.path === keep) - (a.f.path === keep) || b.t - a.t)[0].f.path;
}
