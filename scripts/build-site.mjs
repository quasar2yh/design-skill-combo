#!/usr/bin/env node
// Aggregate every docs/results/<prompt>/<run>/meta.json into docs/results/index.json for the gallery, with each run's
// evaluation (eval.json) and the rubrics. An evaluation whose rubric, primary page or evaluation model no longer
// matches is marked `stale`: the gallery shows the run as waiting for an evaluation.
// It also writes docs/share/<run id>.html for each successful run: a page with a preview card (og tags) that a
// tournament champion's link points to, which then opens the prompt's medium page (docs/web/, docs/slides/, …).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fssFirst, fssSteps, hasFssSteps, modesOf, stepsFor } from "./fss.mjs";
import { modeName, setupName } from "../docs/eval.js";
import { PROMPT_HASH } from "./judge-prompt.mjs";
import { RESULTS_DIR, ROOT, listPrompts, loadConfig, loadPrompt, loadRubrics, mediaOf, mediumOf, pickPrimary, rubricHash, samePage } from "./lib.mjs";

const config = loadConfig();
const evals = loadRubrics();
const judgeModelId = config.judge ? config.models[config.judge.model] ?? config.judge.model : null;

function readEval(dir, m) {
  const f = join(dir, "eval.json");
  if (!existsSync(f)) return null;
  const e = JSON.parse(readFileSync(f, "utf8"));
  const rub = evals.rubrics.find((r) => r.prompts.includes(m.prompt));
  const page = m.primary && join(dir, ...m.primary.split("/"));
  const stale = !rub || e.judge?.rubric !== rubricHash(rub) || e.input?.primary !== m.primary
    || !page || !existsSync(page) || !samePage(e.input?.primaryHash, readFileSync(page))
    || (!e.anchor && (e.judge?.modelId !== judgeModelId || e.judge?.effort !== config.judge?.effort || e.judge?.prompt !== PROMPT_HASH));
  const j = e.judge ?? {};
  return {
    scores: e.scores, summary: e.summary ?? null, anchor: Boolean(e.anchor), stale, at: e.at ?? null, costUsd: e.costUsd ?? null,
    // Each sample's scores, without notes, when the rubric scores a run several times (judge.mjs `samples`).
    samples: e.samples?.map((x) => ({ scores: Object.fromEntries(Object.entries(x.scores).map(([k, v]) => [k, { score: v.score }])) })) ?? null,
    judge: e.anchor ? null : { modelId: j.modelId, effort: j.effort, thinking: j.thinking, thinkingTokens: j.thinkingTokens, claudeVersion: j.claudeVersion },
  };
}
const runs = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  const pdir = join(RESULTS_DIR, prompt);
  if (prompt.endsWith(".json")) continue;
  for (const id of readdirSync(pdir)) {
    const f = join(pdir, id, "meta.json");
    if (!existsSync(f)) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    const resp = join(pdir, id, "response.md");
    const primary = pickPrimary(m.files ?? [], existsSync(resp) ? readFileSync(resp, "utf8") : "", m.primary);
    if (primary !== m.primary) {
      console.log(`  primary ${id}: ${m.primary} → ${primary}`);
      m.primary = primary;
      writeFileSync(f, JSON.stringify(m, null, 2));
    }
    // What only the scripts need stays in meta.json.
    const { loaded: _loaded, packages: _packages, public: pub, steps, ...shown } = m;
    // The text of a step stays in meta.json, where the detail view reads it: FSS runs would double the index.
    runs.push({ ...shown, mode: m.mode ?? "basic", ...(steps && { steps: steps.length }), ...(pub && { public: { bytes: pub.bytes, movedBytes: pub.movedBytes } }), eval: m.status === "ok" ? readEval(join(pdir, id), m) : null, base: `results/${prompt}/${id}/` });
  }
}

// The FSS messages after the prompt: every step of a pack once per medium, and for each detailed prompt the numbers of its steps.
const fss = Object.fromEntries(Object.keys(config.variants).filter(hasFssSteps).map((v) => [v, Object.fromEntries(mediaOf(evals.rubrics).map((medium) => [medium, fssSteps(v, medium)]).filter(([, steps]) => steps))]));
const fssOf = (id, medium) => {
  if (!modesOf(id).includes("fss")) return undefined;
  const packs = Object.entries(fss).filter(([, byMedium]) => byMedium[medium]);
  return packs.length ? Object.fromEntries(packs.map(([v, byMedium]) => [v, stepsFor(byMedium[medium], id).map((s) => byMedium[medium].indexOf(s))])) : undefined;
};

const used = new Set(runs.map((r) => r.prompt));
// Order prompts as the presets first name them (standard → prototype → features), then the rest by name.
const presetOrder = [];
const walk = (v) => {
  if (typeof v === "string") return config.presets?.[v] ? walk(config.presets[v]) : null;
  for (const e of v ?? []) {
    if (typeof e === "string") walk(e);
    else for (const p of [e?.prompt ?? []].flat()) if (!presetOrder.includes(p)) presetOrder.push(p);
  }
};
for (const name of Object.keys(config.presets ?? {})) walk(name);
const rank = (p) => (presetOrder.includes(p) ? presetOrder.indexOf(p) : presetOrder.length);
const prompts = listPrompts()
  .filter((p) => used.has(p))
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  .map((id) => {
    const text = loadPrompt(id);
    const notesFile = join(ROOT, "notes", `${id}.md`);
    const notes = existsSync(notesFile) ? readFileSync(notesFile, "utf8").replace(/\r\n/g, "\n").trim() : null;
    const medium = mediumOf(evals.rubrics, id);
    return { id, title: text.split("\n")[0], text, notes, medium, fss: fssOf(id, medium) };
  });

let repoUrl = config.site?.repoUrl ?? null;
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
if (!repoUrl && pkg.repository) repoUrl = String(pkg.repository.url ?? pkg.repository).replace(/^git\+/, "").replace(/\.git$/, "");

// Preview cards need absolute addresses: the GitHub Pages site of the repository unless site.pagesUrl says otherwise.
const gh = /github\.com\/([^/]+)\/([^/#?]+)/.exec(repoUrl ?? "");
const pagesUrl = config.site?.pagesUrl ?? (gh ? `https://${gh[1].toLowerCase()}.github.io/${gh[2]}/` : null);
// Shared likes and champions (docs/adr/0002): off until site.votesEndpoint names the Apps Script web app. Everyone's
// totals are votes.json on the votes branch, which the votes workflow keeps up to date.
const votesEndpoint = config.site?.votesEndpoint || null;
const votesFeed = config.site?.votesFeed ?? (gh ? `https://raw.githubusercontent.com/${gh[1]}/${gh[2]}/votes/votes.json` : null);

const index = {
  generatedAt: new Date().toISOString(),
  repoUrl,
  pagesUrl,
  sharePages: Boolean(pagesUrl),
  votes: votesEndpoint ? { endpoint: votesEndpoint, feed: votesFeed } : null,
  prompts,
  fss: Object.fromEntries(Object.entries(fss).map(([v, byMedium]) => [v, { first: fssFirst(v), steps: Object.fromEntries(Object.entries(byMedium).map(([k, steps]) => [k, steps.map(({ skill, ref, focus, text }) => ({ skill, ref, focus, text }))])) }])),
  variants: Object.fromEntries(Object.entries(config.variants).map(([k, v]) => [k, { label: v.label, invoke: v.invoke ?? null, plugins: v.plugins }])),
  skills: Object.fromEntries(Object.entries(config.skills).map(([k, s]) => [k, { repo: s.repo, commit: s.commit, license: s.license }])),
  models: config.models,
  efforts: config.efforts,
  evaluation: { qualityLine: evals.qualityLine ?? null, rubrics: evals.rubrics, judge: config.judge ? { model: config.judge.model, modelId: judgeModelId, effort: config.judge.effort } : null },
  runs: runs.sort((a, b) => a.id.localeCompare(b.id)),
};
writeFileSync(join(RESULTS_DIR, "index.json"), JSON.stringify(index, null, 1));
console.log(`docs/results/index.json: ${runs.length} runs across ${prompts.length} prompts`);

// ---------- share pages ----------
const SHARE_DIR = join(ROOT, "docs", "share");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MODEL_NAMES = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
const modelName = (r) => { const m = /claude-(\w+)-(\d+)-(\d+)/.exec(r.modelId || ""); return m ? `${MODEL_NAMES[m[1]] ?? m[1]} ${m[2]}.${m[3]}` : r.modelId || r.model; };
function sharePage(r) {
  const shot = (r.shots ?? []).find((x) => x.file === r.primary && x.thumb) ?? (r.shots ?? []).find((x) => x.thumb);
  const title = `토너먼트 우승작 · ${[setupName(index.variants, r), modeName(r)].filter(Boolean).join(" · ")} · ${modelName(r)} · effort ${r.effort}`;
  const task = prompts.find((p) => p.id === r.prompt)?.title ?? r.prompt;
  const desc = `“${task.length > 70 ? task.slice(0, 70) + "…" : task}” 같은 프롬프트로 만든 결과를 토너먼트로 겨뤄 고른 우승작입니다. 직접 골라 보세요.`;
  const self = `${pagesUrl}share/${encodeURIComponent(r.id)}.html`;
  const target = `../${mediumOf(evals.rubrics, r.prompt)}/#${new URLSearchParams({ p: r.prompt, view: "tournament", champ: r.id })}`;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Design Skill Combo">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${shot ? `<meta property="og:image" content="${esc(pagesUrl + r.base + shot.thumb)}">\n<meta property="og:image:width" content="1440">\n<meta property="og:image:height" content="${shot.stage?.height ?? 900}">\n` : ""}<meta property="og:url" content="${esc(self)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc(self)}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f3f2ec;color:#161c1a;font:16px/1.6 system-ui,sans-serif}a{color:#245544}</style>
</head>
<body>
<p>토너먼트 우승작으로 이동합니다. <a href="${esc(target)}">바로 가기</a></p>
<script>location.replace(${JSON.stringify(target)});</script>
</body>
</html>
`;
}
if (pagesUrl) {
  mkdirSync(SHARE_DIR, { recursive: true });
  const keep = new Set();
  for (const r of runs.filter((x) => x.status === "ok" && x.primary)) {
    const f = `${r.id}.html`;
    keep.add(f);
    writeFileSync(join(SHARE_DIR, f), sharePage(r));
  }
  for (const f of readdirSync(SHARE_DIR)) if (!keep.has(f)) rmSync(join(SHARE_DIR, f));
  console.log(`docs/share/: ${keep.size} share pages for ${pagesUrl}`);
}
