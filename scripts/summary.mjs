#!/usr/bin/env node
// Write a per-prompt metrics table from docs/results/index.json into RESULTS.md between the RESULTS markers, with each
// run's evaluation score (100점 만점, docs/eval.js) where it has a current one.
//   node scripts/summary.mjs           update RESULTS.md
//   node scripts/summary.mjs --print   print the markdown instead
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AUX_HTML, RESULTS_DIR, ROOT, parseArgs } from "./lib.mjs";
import { modeName, picksSkill, rubricOf, runScores } from "../docs/eval.js";

const args = parseArgs(process.argv.slice(2));
const idx = JSON.parse(readFileSync(join(RESULTS_DIR, "index.json"), "utf8"));
const NAMES = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
const model = (r) => { const m = /claude-(\w+)-(\d+)-(\d+)/.exec(r.modelId || ""); return m ? `${NAMES[m[1]] ?? m[1]} ${m[2]}.${m[3]}` : r.model; };
const t = (ms) => (ms == null ? "–" : `${(ms / 60000).toFixed(1)}분`);
const usd = (c) => (c == null ? "–" : `$${c.toFixed(2)}`);
const k = (n) => (n == null ? "–" : `${(n / 1000).toFixed(1)}k`);
const rubrics = idx.evaluation?.rubrics ?? [];
const score = (r, rub) => {
  if (!r.eval || r.eval.stale) return r.status === "ok" ? "대기" : "–";
  const s = runScores(rub, r.eval, r.checks); // null until check has run
  return s ? s.score.toFixed(1) + (r.eval.anchor ? "†" : "") : "대기";
};
const vOrder = Object.keys(idx.variants);
const mOrder = Object.keys(idx.models);

function skillCell(r) {
  const picks = picksSkill(idx.variants, r);
  if (r.runner === "codex") {
    const reads = (r.skillReads ?? []).map((s) => `\`${s}\``).join(" ");
    return [r.codexInvoke && `\`${r.codexInvoke}\``, reads && `읽기 기록 ${reads}`].filter(Boolean).join(" · ")
      || (picks ? "읽기 기록 없음" : "–");
  }
  const parts = [];
  if (r.invoke) parts.push(`\`/${r.invoke}\``);
  const auto = [...new Set(r.skillCalls ?? [])].filter((s) => !r.invoke || !s.endsWith(r.invoke.split(":").pop()));
  if (auto.length) parts.push(auto.map((s) => `↳ \`${s}\``).join(" "));
  return parts.join(" ") || (picks ? "선택 안 함" : "–");
}

const versions = [["Claude Code", "claudeVersion"], ["Codex CLI", "codexVersion"]].flatMap(([label, key]) => {
  const found = [...new Set(idx.runs.map((r) => r[key]).filter(Boolean))];
  return found.length ? [`${label} ${found.join(", ")}`] : [];
});
let md = `## 실행 결과 표\n\n실행 ${idx.runs.length}회 · 성공 ${idx.runs.filter((r) => r.status === "ok").length}회${versions.length ? ` · ${versions.join(" · ")}` : ""}. 각 행에서 해당 실행의 메타데이터를 볼 수 있습니다. 비용은 토큰을 API 단가로 환산한 참고값입니다. 평가는 카테고리 기준표로 매긴 100점 만점 점수이고, †는 점수를 고정한 기준 예시, 대기는 아직 채점하지 않은 실행입니다. 게임과 애니메이션 장면은 채점하지 않아 평가 열이 없습니다.\n`;
for (const p of idx.prompts) {
  const rs = idx.runs.filter((r) => r.prompt === p.id).sort((a, b) =>
    vOrder.indexOf(a.variant) - vOrder.indexOf(b.variant) || mOrder.indexOf(a.model) - mOrder.indexOf(b.model) || idx.efforts.indexOf(a.effort) - idx.efforts.indexOf(b.effort) || a.mode.localeCompare(b.mode) || a.rep - b.rep);
  const rub = rubricOf(rubrics, p.id); // null: not scored, no 평가 column
  md += `\n### ${p.id} — ${p.title}\n\n| 변형 | 모델 | effort | 상태 | 사용 스킬 |${rub ? " 평가 |" : ""} 요구 항목 | 시간 | 비용 | 턴 | 출력 토큰 | HTML |\n|---|---|---|---|---|${rub ? "---:|" : ""}---:|---:|---:|---:|---:|---:|\n`;
  for (const r of rs) {
    const html = (r.files ?? []).filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path) && !AUX_HTML.test(f.path)).length;
    const status = r.status === "ok" ? "성공" : r.rateLimited ? "사용 한도" : r.status;
    md += `| [${r.variant}${modeName(r) && ` · ${modeName(r)}`}${r.rep > 1 ? ` #${r.rep}` : ""}](docs/${r.base}meta.json) | ${model(r)} | ${r.effort} | ${status} | ${skillCell(r)} |${rub ? ` ${score(r, rub)} |` : ""} ${r.checks?.total ? `${r.checks.passed}/${r.checks.total}` : "–"} | ${t(r.durationMs ?? r.wallMs)} | ${usd(r.costUsd)} | ${r.numTurns ?? "–"} | ${k(r.usage?.output)} | ${html} |\n`;
  }
}

if (args.print) { console.log(md); process.exit(0); }
const target = join(ROOT, "RESULTS.md");
const src = readFileSync(target, "utf8");
const table = `<!-- RESULTS:START -->\n${md}\n<!-- RESULTS:END -->`;
// Keep the file's own line endings (a Windows checkout has CRLF) so the table does not show up as a whole-file diff.
const out = src.replace(/<!-- RESULTS:START -->[\s\S]*<!-- RESULTS:END -->/, () => (src.includes("\r\n") ? table.replace(/\r?\n/g, "\r\n") : table));
writeFileSync(target, out);
console.log("RESULTS.md results table updated");
