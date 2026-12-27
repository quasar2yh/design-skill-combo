#!/usr/bin/env node
// Combine first-screen screenshots into side-by-side comparison sheets for the README.
//   docs/compare/<prompt>.jpg         every variant at Opus 5.5 · high
//   docs/compare/<prompt>-opus-5.6-max.jpg  every variant at Opus 5.6 · max, if there are any
//   docs/compare/<prompt>-models.jpg  baseline across models and efforts (when there is more than one)
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { ROOT, RESULTS_DIR } from "./lib.mjs";
import { modeName, picksSkill } from "../docs/eval.js";

const OUT = join(ROOT, "docs", "compare");
const idx = JSON.parse(readFileSync(join(RESULTS_DIR, "index.json"), "utf8"));
const vOrder = Object.keys(idx.variants);
const mOrder = Object.keys(idx.models);
const NAMES = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
const model = (r) => { const m = /claude-(\w+)-(\d+)-(\d+)/.exec(r.modelId || ""); return m ? `${NAMES[m[1]] ?? m[1]} ${m[2]}.${m[3]}` : r.model; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const byVariant = (a, b) => vOrder.indexOf(a.variant) - vOrder.indexOf(b.variant) || a.mode.localeCompare(b.mode);
const label = (r) => [r.variant, modeName(r)].filter(Boolean).join(" · ");
const usable = (r) => r.status === "ok" && r.rep === 1 && r.shots?.length && existsSync(join(RESULTS_DIR, "..", r.base, r.shots[0].thumb));
const sheets = [];
for (const p of idx.prompts) {
  const runs = idx.runs.filter((r) => r.prompt === p.id && usable(r));
  for (const [id, effort, name] of [["opus", "high", p.id], ["opus-5.6", "max", `${p.id}-opus-5.6-max`]]) {
    const skills = runs.filter((r) => r.model === id && r.effort === effort).sort(byVariant);
    if (skills.length > 1) sheets.push({ medium: p.medium, name, title: `${p.id} — 스킬별 (${model(skills[0])} · ${effort})`, runs: skills, label });
  }
  const codexModels = new Set(runs.filter((r) => r.runner === "codex").map((r) => r.model));
  for (const id of codexModels) {
    const high = runs.filter((r) => r.model === id && r.effort === "high").sort(byVariant);
    if (high.length > 1) sheets.push({ medium: p.medium, name: `${p.id}-${id}`, title: `${p.id} — 스킬별 (${id} · high)`, runs: high, label });
  }
  const models = runs.filter((r) => r.variant === "baseline" && r.mode === "basic")
    .sort((a, b) => mOrder.indexOf(a.model) - mOrder.indexOf(b.model) || idx.efforts.indexOf(a.effort) - idx.efforts.indexOf(b.effort));
  if (models.length > 2) sheets.push({ medium: p.medium, name: `${p.id}-models`, title: `${p.id} — 모델·effort별 (스킬 없음)`, runs: models, label: (r) => `${model(r)} · ${r.effort}` });
}

function html({ title, medium, runs, label }) {
  const cols = runs.length > 4 ? 3 : 2;
  const cells = runs.map((r) => {
    const img = readFileSync(join(RESULTS_DIR, "..", r.base, r.shots[0].thumb)).toString("base64");
    const detected = r.skillReads ?? r.skillCalls ?? [];
    const auto = picksSkill(idx.variants, r) && detected.length ? ` → ${[...new Set(detected)].join(", ")}` : "";
    const ms = r.durationMs ?? r.wallMs;
    const stats = [ms != null && `${(ms / 60000).toFixed(1)}분`, r.costUsd != null && `$${r.costUsd.toFixed(2)}`, r.checks?.total > 0 && `요구 항목 ${r.checks.passed}/${r.checks.total}`].filter(Boolean).join(" · ");
    return `<figure><figcaption><b>${esc(label(r))}</b><span class="auto">${esc(auto)}</span><span class="stats">${esc(stats)}</span></figcaption><img${["slides", "scenes"].includes(medium) ? ' class="wide"' : ""} src="data:image/jpeg;base64,${img}"></figure>`;
  }).join("");
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#eceae4;font:15px/1.4 "Segoe UI","Malgun Gothic",system-ui,sans-serif;color:#1c1b19}
    main{padding:28px;width:${cols * 600 + (cols - 1) * 20}px}
    h1{font-size:20px;margin:0 0 18px;font-weight:650}
    .grid{display:grid;grid-template-columns:repeat(${cols},600px);gap:20px}
    figure{margin:0;background:#fff;border:1px solid #d6d3cb;border-radius:8px;overflow:hidden}
    figcaption{display:flex;gap:8px;white-space:nowrap;align-items:baseline;padding:9px 12px;border-bottom:1px solid #e4e1d9}
    figcaption b{font-size:15px}.auto{color:#6b675e;font-size:13px}.stats{margin-left:auto;color:#6b675e;font-size:13px;white-space:nowrap}
    img{display:block;width:600px;height:375px;object-fit:cover;object-position:top}
    img.wide{height:338px}
  </style><main><h1>${esc(title)}</h1><div class="grid">${cells}</div></main>`;
}

let browser;
for (const channel of ["chrome", "msedge", "chromium"]) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* try next */ }
}
if (!browser) throw new Error("No Chrome/Edge found. Install Google Chrome or run `npx playwright install chromium`.");
mkdirSync(OUT, { recursive: true });
const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 });
for (const s of sheets) {
  await page.setContent(html(s), { waitUntil: "load" });
  await page.locator("main").screenshot({ path: join(OUT, `${s.name}.jpg`), type: "jpeg", quality: 82 });
  console.log(`docs/compare/${s.name}.jpg  (${s.runs.length} runs)`);
}
await browser.close();
