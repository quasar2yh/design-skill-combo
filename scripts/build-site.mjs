#!/usr/bin/env node
// Aggregate every docs/results/<prompt>/<run>/meta.json into docs/results/index.json for the gallery.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RESULTS_DIR, ROOT, listPrompts, loadConfig, loadPrompt, pickPrimary } from "./lib.mjs";

const config = loadConfig();
const runs = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  const pdir = join(RESULTS_DIR, prompt);
  if (prompt.endsWith(".json")) continue;
  for (const id of readdirSync(pdir)) {
    const f = join(pdir, id, "meta.json");
    if (!existsSync(f)) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    const resp = join(pdir, id, "response.md");
    const primary = pickPrimary(m.files ?? [], existsSync(resp) ? readFileSync(resp, "utf8") : "");
    if (primary !== m.primary) {
      console.log(`  primary ${id}: ${m.primary} → ${primary}`);
      m.primary = primary;
      writeFileSync(f, JSON.stringify(m, null, 2));
    }
    runs.push({ ...m, base: `results/${prompt}/${id}/` });
  }
}

const used = new Set(runs.map((r) => r.prompt));
// Order prompts as the presets first name them (standard → prototype → features), then the rest by name.
const presetOrder = [];
const walk = (v) => {
  if (typeof v === "string") return config.presets?.[v] ? walk(config.presets[v]) : null;
  for (const e of v ?? []) if (typeof e === "string") walk(e); else if (e?.prompt && !presetOrder.includes(e.prompt)) presetOrder.push(e.prompt);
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
    return { id, title: text.split("\n")[0], text, notes };
  });

let repoUrl = config.site?.repoUrl ?? null;
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
if (!repoUrl && pkg.repository) repoUrl = String(pkg.repository.url ?? pkg.repository).replace(/^git\+/, "").replace(/\.git$/, "");

const index = {
  generatedAt: new Date().toISOString(),
  repoUrl,
  prompts,
  variants: Object.fromEntries(Object.entries(config.variants).map(([k, v]) => [k, { label: v.label, invoke: v.invoke ?? null, plugins: v.plugins }])),
  skills: Object.fromEntries(Object.entries(config.skills).map(([k, s]) => [k, { repo: s.repo, commit: s.commit, license: s.license }])),
  models: config.models,
  efforts: config.efforts,
  runs: runs.sort((a, b) => a.id.localeCompare(b.id)),
};
writeFileSync(join(RESULTS_DIR, "index.json"), JSON.stringify(index, null, 1));
console.log(`docs/results/index.json: ${runs.length} runs across ${prompts.length} prompts`);
