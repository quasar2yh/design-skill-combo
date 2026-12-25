#!/usr/bin/env node
// Score each successful run against its category's rubric (evals/rubrics.json) with one Claude Code call, and write
// eval.json next to its meta.json. A rubric with `samples: N` calls N times in a row (the repeated evidence is read from
// the prompt cache) and keeps each criterion's median; eval.json keeps every sample. The evaluation model sees screenshots, the automatic checks, the page text, the
// answer key and the model's last reply, plus the rubric's anchors (runs with fixed scores) as its scale. It is not
// told which model or skill made the run.
//   node scripts/judge.mjs                       runs without a current evaluation
//   node scripts/judge.mjs --dry-run             list them and why
//   node scripts/judge.mjs --only a,b            run IDs containing any of these (a full run ID picks only that run)
//   node scripts/judge.mjs --limit 8             at most this many calls
//   node scripts/judge.mjs --force               score again even when current
//   node scripts/judge.mjs --model opus --effort high   another evaluation model (bench.config.json `judge` is the default)
//   node scripts/judge.mjs --trial DIR --only a [--hide-anchor b]   score into DIR/<id>.json and leave eval.json alone;
//     an anchor named in --only is scored too, with itself left out of the scale; --hide-anchor leaves others out
// An evaluation is current while the evaluation model, its effort, this script's instructions, the rubric (with its
// anchors) and the primary HTML are all unchanged. On a usage limit it stops; the same command resumes.
// A rubric for games or animation scenes gets the one sheet of frames taken at fixed moments, the measures and the
// words on screen at each (stage-check.mjs). The page is not opened again.
// A rubric for slides gets slide evidence (each slide, a sheet of every step, the stepping measures, the text of
// each slide and the speaker notes found) in place of full-page screenshots. A rubric with `draft: true` is scored
// only with --trial.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { RESULTS_DIR, ROOT, claudeSignedIn, claudeVersion, findClaude, list, loadConfig, loadPrompt, loadRubrics, isolatedPage, pageHash, parseArgs, rubricHash, rubricMedium, samePage, serveStatic } from "./lib.mjs";
import { roundHalf, runScores } from "../docs/eval.js";
import { PROMPT_HASH, SYSTEM } from "./judge-prompt.mjs";
import { STEPS_ON_SHEET } from "./deck.mjs";
import { stageOf } from "./stage.mjs";

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  const lines = readFileSync(new URL(import.meta.url), "utf8").split(/\r?\n/);
  const end = lines.findIndex((l, i) => i > 0 && !l.startsWith("//"));
  console.log(lines.slice(1, end).join("\n").replace(/^\/\/ ?/gm, ""));
  process.exit(0);
}
const config = loadConfig();
const { rubrics } = loadRubrics();
for (const rub of rubrics) {
  if (rub.samples !== undefined && !(Number.isInteger(rub.samples) && rub.samples > 0 && rub.samples % 2)) {
    throw new Error(`Rubric ${rub.id}: samples must be an odd whole number, so each median is a score a sample gave.`);
  }
}
const judge = {
  model: String(args.model ?? config.judge.model),
  effort: String(args.effort ?? config.judge.effort),
  concurrency: Number(args.concurrency ?? config.judge.concurrency),
  timeoutMin: Number(config.judge.timeoutMinutes),
  budget: Number(config.judge.maxBudgetUsd),
};
judge.modelId = config.models[judge.model] ?? judge.model;
if (judge.modelId.startsWith("gpt-")) throw new Error("The evaluation model runs through Claude Code: pick a Claude model.");
if (!config.efforts.includes(judge.effort)) throw new Error(`Unknown effort "${judge.effort}"`);


const TILE = { desk: { width: 1440, height: 2576, max: 4 }, phone: { width: 390, height: 2576, max: 2 } };
const TEXT_MAX = 12000;
const HIDDEN_MAX = 4000;
const REPLY_MAX = 4000;
const FIXTURE_MAX = 4000;

// ---------- which runs ----------
const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
const only = list(args.only);
const trial = args.trial ? String(args.trial) : null;
const hiddenAnchors = new Set(list(args["hide-anchor"]) ?? []);
const all = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  const rub = rubrics.find((r) => r.prompts.includes(prompt));
  if (!rub) continue;
  for (const id of readdirSync(join(RESULTS_DIR, prompt))) {
    const dir = join(RESULTS_DIR, prompt, id);
    if (!existsSync(join(dir, "meta.json"))) continue;
    const m = readJson(join(dir, "meta.json"));
    if (m.status !== "ok" || !m.primary || !existsSync(join(dir, ...m.primary.split("/")))) continue;
    const page = readFileSync(join(dir, ...m.primary.split("/")));
    all.push({ m, dir, rub, id, page, primaryHash: pageHash(page) });
  }
}

function staleness(r) {
  const f = join(r.dir, "eval.json");
  const anchor = r.rub.anchors.find((a) => a.run === r.id);
  if (!existsSync(f)) return "new";
  const e = readJson(f);
  if (!samePage(e.input?.primaryHash, r.page) || e.input?.primary !== r.m.primary) return "page";
  if (e.judge?.rubric !== rubricHash(r.rub)) return "rubric";
  if (anchor) return e.anchor ? null : "anchor";
  if (e.anchor) return "anchor";
  if (e.judge?.modelId !== judge.modelId || e.judge?.effort !== judge.effort) return "model";
  if (e.judge?.prompt !== PROMPT_HASH) return "instructions";
  return args.force ? "force" : null;
}

// Anchors keep their approved scores: write them without a call.
for (const r of all) {
  const a = r.rub.anchors.find((x) => x.run === r.id);
  const why = a && staleness(r);
  if (!why) continue;
  if (why === "page") {
    // The approved scores were for another page: a person has to look at this one and approve them again.
    console.log(`⚠ anchor ${r.id}: its primary page changed; check it and approve its scores again in evals/rubrics.json`);
    continue;
  }
  writeFileSync(join(r.dir, "eval.json"), JSON.stringify({
    rubric: r.rub.id, anchor: true, scores: a.scores, summary: a.summary,
    judge: { rubric: rubricHash(r.rub) }, input: { primary: r.m.primary, primaryHash: r.primaryHash }, at: new Date().toISOString(),
  }, null, 2));
  console.log(`⚓ anchor ${r.id}`);
}

const isAnchor = (r) => r.rub.anchors.some((a) => a.run === r.id);
const todo = all
  .filter((r) => !isAnchor(r) || (trial && only?.includes(r.id)))
  .filter((r) => !r.rub.draft || trial)
  .filter((r) => !only || only.some((o) => (all.some((x) => x.id === o) ? r.id === o : r.id.includes(o))))
  .map((r) => ({ ...r, why: trial ? "trial" : staleness(r) }))
  .filter((r) => r.why)
  .slice(0, args.limit ? Number(args.limit) : undefined);

console.log(`Evaluation model: ${judge.modelId} · effort ${judge.effort}. ${todo.length} of ${all.length} runs to score.`);
for (const r of todo) console.log(`  · ${r.id} (${r.why})`);
if (args["dry-run"] || !todo.length) process.exit(0);
if (trial) mkdirSync(trial, { recursive: true });
for (const rub of rubrics) {
  for (const a of rub.anchors) if (!all.some((r) => r.id === a.run)) throw new Error(`Anchor ${a.run} has no successful run.`);
}

const bin = findClaude();
if (claudeSignedIn(bin) === false && !process.env.ANTHROPIC_API_KEY) throw new Error("Claude Code is not signed in.");
const version = claudeVersion(bin);

// ---------- evidence ----------
let browser;
for (const channel of ["chrome", "msedge", "chromium"]) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* next */ }
}
if (!browser) throw new Error("No Chrome/Edge found.");
const newPage = () => isolatedPage(browser, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const { server, url: base } = await serveStatic(RESULTS_DIR);
const fileUrl = (dir, p) => base + relative(RESULTS_DIR, join(dir, ...p.split("/"))).split(sep).map(encodeURIComponent).join("/");
const image = (data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } });
const text = (t) => ({ type: "text", text: t });
const clip = (s, n) => (s.length > n ? `${s.slice(0, n)}\n…(${s.length - n}자 생략)` : s);

/** Cut a tall screenshot into pieces the model reads at full resolution (2576px long edge, 4784 image tokens). */
async function tiles(dir, path, { width, height, max }) {
  const page = await newPage();
  try {
    await page.setViewportSize({ width, height: Math.min(height, 2000) });
    await page.setContent(`<!doctype html><body style="margin:0;background:#fff"><img src="${fileUrl(dir, path)}" style="display:block">`);
    const h = await page.evaluate(async () => { const i = document.images[0]; await i.decode().catch(() => {}); return i.naturalHeight; });
    const out = [];
    for (let y = 0; y < h && out.length < max; y += height) {
      const buf = await page.screenshot({ type: "jpeg", quality: 82, fullPage: true, clip: { x: 0, y, width, height: Math.min(height, h - y) } });
      out.push({ data: buf.toString("base64"), from: y, to: Math.min(h, y + height) });
    }
    return { tiles: out, height: h };
  } finally {
    await page.close();
  }
}

/** The page as first opened: visible text, and text inside hidden panels (tabs, steps, dialogs). */
async function pageText(dir, path) {
  const page = await newPage();
  try {
    await page.goto(fileUrl(dir, path), { waitUntil: "load", timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    return await page.evaluate(() => {
      const svg = [...document.querySelectorAll("svg text")].map((t) => t.textContent.trim()).filter(Boolean);
      let visible = document.body.innerText.replace(/\n{3,}/g, "\n\n").trim();
      const extra = svg.filter((t) => !visible.includes(t));
      if (extra.length) visible += `\n[그림 속 글자] ${extra.join(" · ")}`;
      const hidden = [];
      for (const el of document.body.querySelectorAll("*")) {
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) || getComputedStyle(el).display !== "none") continue;
        if (el.parentElement && getComputedStyle(el.parentElement).display === "none") continue;
        const t = el.textContent.replace(/\s+/g, " ").trim();
        if (t) hidden.push(t);
      }
      return { visible, hidden: hidden.join("\n") };
    });
  } finally {
    await page.close();
  }
}

// fixtures/README.md keeps the answer key of each prompt under "### <prompt-id>"; small fixture files go in whole.
const fixtureReadme = existsSync(join(ROOT, "fixtures", "README.md")) ? readFileSync(join(ROOT, "fixtures", "README.md"), "utf8").replace(/\r\n/g, "\n") : "";
function answerKey(prompt) {
  const parts = [];
  const sec = fixtureReadme.split(/\n(?=### )/).find((s) => s.startsWith(`### ${prompt}`));
  if (sec) parts.push(sec.split(/\n(?=## )/)[0].replace(/^### .*\n/, "").trim());
  const dir = join(ROOT, "fixtures", prompt);
  if (existsSync(dir)) {
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
      .map((d) => relative(dir, join(d.parentPath ?? d.path, d.name)).split(sep).join("/"));
    for (const f of files) {
      const body = readFileSync(join(dir, ...f.split("/")), "utf8");
      if (body.length <= FIXTURE_MAX) parts.push(`작업 폴더에 있던 파일 \`${f}\`:\n\`\`\`\n${body.trim()}\n\`\`\``);
    }
    if (files.some((f) => readFileSync(join(dir, ...f.split("/")), "utf8").length > FIXTURE_MAX)) {
      parts.push(`작업 폴더에 있던 파일 목록: ${files.join(", ")}`);
    }
  }
  return parts.join("\n\n");
}

const pct = (x) => `${Math.round(x * 100)}%`;
function checksText(c, rub) {
  if (!c) return "자동 검사 결과가 없습니다.";
  if (c.stage) return stageText(c, rub);
  const lines = [];
  const miss = c.items.filter((i) => !i.ok);
  lines.push(`- 요구 항목: ${c.passed}/${c.total} 통과 (페이지 글에 해당 낱말이 있는지 본 검사).${miss.length ? " 통과하지 못한 것: " + miss.map((i) => `${i.label}${i.missing ? ` (찾지 못한 낱말: ${i.missing.join(", ")})` : ""}${i.forbidden ? ` (있으면 안 되는 낱말이 나옴: ${i.forbidden.join(", ")})` : ""}`).join("; ") : ""}`);
  if (rubricMedium(rub) === "slides") {
    lines.push(deckText(c));
    if (rub.criteria.some((x) => x.auto)) lines.push(`- 기술 완성도는 위 측정값으로 따로 계산하므로 채점하지 않는다.`);
    return lines.join("\n");
  }
  lines.push(`- 1440px: 페이지 가로 넘침 ${c.overflowX}px · 잘려서 볼 수 없는 글자 ${c.clipped}개${c.clippedSample?.length ? ` (예: ${c.clippedSample.slice(0, 3).join(" | ")})` : ""} · 옆으로 스크롤해야 보이는 글자 ${c.scrollX}개 · 불러올 때 JS 오류 ${c.jsErrors.length}개`);
  if (c.layout) lines.push(`- 글자 크기: 높이 12px 미만으로 그려진 글자 비율 ${pct(c.layout.smallTextShare)} · 글자 줄 높이 중앙값 ${c.layout.medianBoxPx}px · 첫 세 화면에서 서로 겹친 글자 상자 ${c.layout.overlaps}쌍 · 페이지 높이 ${c.layout.height}px`);
  if (c.phone) lines.push(`- 390px: 페이지 가로 넘침 ${c.phone.overflowX}px · 화면 밖으로 나간 글자 ${c.phone.offscreen}개`);
  const k = c.clicks;
  if (k && !k.error) lines.push(`- 클릭 기록: 조작 요소 ${k.controls}개 중 보이는 ${k.tried}개를 한 번씩 눌러 ${k.changed}개에서 화면이 바뀜.${k.noEffect?.length ? ` 바뀌지 않은 것: ${k.noEffect.map((x) => `"${x}"`).join(", ")}.` : ""}${k.navigated ? ` "${k.navigated}"을 누르면 다른 페이지로 이동함.` : ""} 누를 때 JS 오류 ${k.errorCount}개.${k.idle ? " (가만히 있어도 화면이 계속 바뀌는 페이지)" : ""}`);
  if (rub.criteria.some((x) => x.auto)) lines.push(`- 기술 완성도는 위 측정값으로 따로 계산하므로 채점하지 않는다.`);
  return lines.join("\n");
}

function stageText(c, rub) {
  const s = c.stage;
  const game = rubricMedium(rub) === "games";
  const names = (xs) => xs.map((i) => i.label).join("; ");
  const miss = c.items.filter((i) => !i.ok);
  const inCode = c.items.filter((i) => i.inCode);
  return [
    ...(c.total ? [`- 요구 항목: ${c.passed}/${c.total} 통과 (화면 글자에 해당 낱말이 있는지 본 검사).${miss.length ? ` 통과하지 못한 것: ${names(miss)}.` : ""}${inCode.length ? ` 화면에는 나오지 않았고 코드에만 있는 것(입력 순서가 닿지 않은 화면이거나 캔버스에 그린 글자): ${names(inCode)}.` : ""}`] : []),
    game
      ? `- 입력 순서: 시작할 때 ${s.start.length ? `"${s.start.join('", "')}"을 눌렀다` : "누를 시작 버튼을 찾지 못해 화면 가운데를 클릭하고 Enter와 스페이스를 눌렀다"}. 마지막에는 ${s.again ? `"${s.again}"을 눌렀다` : "다시 시작 버튼이 보이지 않아 R 키를 눌렀다"}.`
      : `- 재생: 클릭하지 않아도 ${s.autoplay ? "화면이 바뀜" : "화면이 거의 바뀌지 않음"}. 반복: ${s.loop == null ? "화면이 바뀌지 않아 알 수 없음" : `22초와 27초 화면이 2초와 7초 화면과 ${s.loop ? "비슷함(20초 뒤 처음으로 돌아감)" : "다름(20초 뒤 처음으로 돌아가지 않음)"}`}.`,
    `- 화면끼리의 차이 (캔버스만, 색 값 0–255의 평균 차이): ${s.moved.join(" · ")}. 0에 가까우면 두 화면이 같다는 뜻이다. 한 가지 색뿐인 빈 화면 ${s.blank}/${s.frames.length}장.`,
    `- 실제 시간으로 잰 속도: ${s.fps == null ? "재지 못함" : `평균 ${s.fps}fps, 가장 느린 1초 ${s.slowest}fps`}. 콘솔 오류 ${s.errorCount}개.`,
    `- 기술 완성도는 위 측정값으로 따로 계산하므로 채점하지 않는다.`,
  ].join("\n");
}

/** The sheet of frames of a game or scene run. */
function stageImages(m, dir, rub) {
  const s = m.shots?.find((x) => x.file === m.primary && x.stage);
  if (!s?.full) return [text("화면을 찍지 못했습니다.")];
  const { frames, width, height } = s.stage;
  const game = rubricMedium(rub) === "games";
  const what = game
    ? "모든 결과물에 같은 입력을 같은 순서로 넣으며 찍은 화면"
    : "페이지를 열고 아무것도 누르지 않은 채 정해진 시각에 찍은 화면";
  return [text(`${what} ${frames.length}장 (${width}×${height}, 왼쪽 위에서 오른쪽으로, 위에서 아래로). 칸 아래 글자가 ${game ? "그때 한 입력" : "그 시각"}이다: ${frames.join(" → ")}`), image(readFileSync(join(dir, s.full)).toString("base64"))];
}

const KEY_NAMES = { ArrowRight: "→", ArrowDown: "↓", PageDown: "PageDown", Space: "스페이스" };
function deckText(c) {
  const d = c.deck;
  if (!d) return "- 슬라이드를 넘겨 본 측정 결과가 없습니다.";
  if (d.error) return `- 슬라이드를 자동으로 넘기지 못했습니다: ${d.error}`;
  const how = d.key
    ? `${KEY_NAMES[d.key] ?? d.key} 키로 넘어감${d.arrowKeys ? "" : " (방향키로는 넘어가지 않음)"}`
    : "→ · ↓ · PageDown · 스페이스 어느 키로도 화면이 바뀌지 않음";
  const end = { max: " (60단계에서 멈춤)", wrap: " (마지막에서 첫 장으로 돌아감)", loop: " (마지막 장에서 한 번 더 누르면 그 장이 비고 단계가 처음부터 다시 시작됨. 여기서 멈춤)" }[d.ended] ?? "";
  return [
    `- 1280×720(16:9) 화면에서 키를 눌러 넘김: ${how}. 장 ${d.slides}개, 단계 ${d.steps}개${end}. 장마다 단계 수 ${d.perSlide.map((s) => s.steps).join(" · ")} (2 이상이면 키를 누를 때마다 장 안에서 차례로 나타나는 것이 있음).`,
    ...(d.perSlide.some((s) => s.entry) ? [`- 장에 들어설 때 저절로 시작한 애니메이션의 시작 시각 수 (2장부터): ${d.perSlide.slice(1).map((s) => s.entry?.starts ?? "–").join(" · ")}. 1–3은 장 전환이나 진행 막대 같은 움직임이고, 5 이상이면 키를 누르지 않아도 장의 요소가 시차를 두고 차례로 나타난다. 스크린샷은 애니메이션이 끝난 뒤 찍었다.`] : []),
    `- 장 번호 표시: ${d.counter.shown}/${d.slides}장에서 보임${d.counter.sample ? ` (예: "${d.counter.sample}")` : ""}.`,
    `- 발표자 노트: 페이지 안에서 찾은 노트 요소 ${d.notes.dom}개, 스크립트 안의 노트 글 ${d.notes.script}개. 자동으로 찾은 것이라 다른 방식으로 넣은 노트는 놓칠 수 있다.`,
    `- 마지막 장: ${d.closing ? "인사 · 질의응답 장으로 보임" : "인사 장이 아님"}.`,
    `- 각 장의 마지막 단계에서 화면이나 상자 밖으로 잘린 글자 ${c.clipped}개${c.clippedSample?.length ? ` (예: ${c.clippedSample.slice(0, 3).join(" | ")})` : ""} · 페이지 가로 넘침 ${c.overflowX}px · 불러올 때 JS 오류 ${c.jsErrors.length}개, 넘길 때 ${d.errorCount}개`,
    ...(c.layout ? [`- 글자 크기: 높이 12px 미만으로 그려진 글자 비율 ${pct(c.layout.smallTextShare)} · 글자 줄 높이 중앙값 ${c.layout.medianBoxPx}px · 서로 겹친 글자 상자 ${c.layout.overlaps}쌍${c.layout.overlapSlides?.length ? ` (${c.layout.overlapSlides.join(", ")}장)` : ""}`] : []),
  ].join("\n");
}

const DECK_SLIDES_MAX = 12;
/** Slide images of a deck run: the sheet of every step, then each slide as its last step left it. */
function deckImages(m, dir) {
  const s = m.shots?.find((x) => x.file === m.primary && x.deck);
  if (!s) return [text("슬라이드 스크린샷이 없습니다.")];
  const img = (p) => image(readFileSync(join(dir, ...p.split("/"))).toString("base64"));
  const blocks = [];
  if (existsSync(join(dir, ...s.deck.stepsSheet.split("/")))) {
    blocks.push(text(`모든 단계를 순서대로 모은 이미지 (${s.deck.steps}단계${s.deck.steps > STEPS_ON_SHEET ? `, 앞 ${STEPS_ON_SHEET}단계만` : ""}). 칸 아래 "3장 · 2/4"는 3장의 4단계 가운데 2단계라는 뜻이다.`), img(s.deck.stepsSheet));
  }
  for (const [i, x] of s.deck.slides.slice(0, DECK_SLIDES_MAX).entries()) {
    blocks.push(text(`${i + 1}장의 마지막 단계 (1280×720${x.steps > 1 ? `, 장 안에서 ${x.steps}단계로 나타남` : ""}):`), img(x.img));
  }
  if (s.deck.slides.length > DECK_SLIDES_MAX) blocks.push(text(`${s.deck.slides.length}장 가운데 앞 ${DECK_SLIDES_MAX}장만 보냈다.`));
  return blocks;
}

function rubricText(rub) {
  const lines = [`# 카테고리: ${rub.label}`, "", "기준표 (괄호 안은 종합 점수를 낼 때의 가중치):"];
  for (const c of rub.criteria) {
    lines.push(`- ${c.id} · ${c.label} (${c.weight})${c.auto ? " — 자동 계산, 채점하지 않음" : ` — ${c.how}`}`);
    for (const k of c.checks) lines.push(`  · ${k}`);
  }
  return lines.join("\n");
}

async function anchorBlocks(rub, self) {
  rub = { ...rub, anchors: rub.anchors.filter((a) => a.run !== self && !hiddenAnchors.has(a.run)) };
  if (!rub.anchors.length) return [text("# 기준 예시\n이 카테고리에는 아직 기준 예시가 없다. 점수 설명(1–5)만으로 매긴다.")];
  const blocks = [text(`# 기준 예시 ${rub.anchors.length}개 (점수 확정)\n같은 카테고리의 다른 결과물이다. 각 기준에서 이들과 비교해 점수를 정한다.`)];
  for (const [i, a] of rub.anchors.entries()) {
    const r = all.find((x) => x.id === a.run);
    const shot = r.m.shots?.find((s) => s.file === r.m.primary && s.thumb);
    // A deck shows its sheet of every step: its cover alone says little about the slides.
    const sheet = rubricMedium(rub) === "slides" ? r.m.shots?.find((s) => s.file === r.m.primary && s.deck)?.deck.stepsSheet : null;
    const lines = [`## 기준 예시 ${i + 1} — 과제: ${loadPrompt(r.m.prompt).split("\n")[0]}`, `한 줄 평: ${a.summary}`];
    for (const c of rub.criteria.filter((x) => !x.auto)) lines.push(`- ${c.id} ${a.scores[c.id].score}점: ${a.scores[c.id].note}`);
    blocks.push(text(lines.join("\n")));
    if (sheet && existsSync(join(r.dir, ...sheet.split("/")))) blocks.push(text(`기준 예시 ${i + 1}의 모든 단계를 순서대로 모은 이미지:`), image(readFileSync(join(r.dir, ...sheet.split("/"))).toString("base64")));
    else if (shot) blocks.push(text(`기준 예시 ${i + 1}의 1440px 첫 화면:`), image(readFileSync(join(r.dir, shot.thumb)).toString("base64")));
  }
  return blocks;
}

async function evidence(r) {
  const { m, dir, rub } = r;
  const isDeck = rubricMedium(rub) === "slides";
  const isStage = Boolean(stageOf(rubricMedium(rub)));
  const blocks = [text(rubricText(rub)), ...(await anchorBlocks(rub, r.id))];
  const key = answerKey(m.prompt);
  blocks.push(text([
    "# 채점할 결과물",
    "## 프롬프트 (모델이 받은 요청 원문)", loadPrompt(m.prompt),
    ...(key ? ["## 정답 자료 (모델은 보지 못한 대조용 자료)", key] : []),
    "## 자동 검사", checksText(m.checks, rub),
  ].join("\n\n")));
  let images = 0;
  const shot = isDeck || isStage ? null : m.shots?.find((s) => s.file === m.primary && s.full);
  if (isDeck || isStage) {
    const d = isDeck ? deckImages(m, dir) : stageImages(m, dir, rub);
    blocks.push(...d);
    images += d.filter((b) => b.type === "image").length;
  }
  if (shot) {
    const t = await tiles(dir, shot.full, TILE.desk);
    const cut = shot.height > t.height ? ` 실제 페이지는 ${shot.height}px로, 스크린샷은 위 ${t.height}px까지다.` : "";
    for (const [i, x] of t.tiles.entries()) {
      blocks.push(text(`1440px 전체 화면 ${i + 1}/${t.tiles.length} (위에서 ${x.from}–${x.to}px${i === 0 ? ", 첫 화면은 위 900px" : ""}).${i === t.tiles.length - 1 ? cut : ""}`), image(x.data));
      images++;
    }
  }
  if (rub.criteria.some((c) => c.phone) && m.phone?.full) {
    const t = await tiles(dir, m.phone.full, TILE.phone);
    for (const [i, x] of t.tiles.entries()) {
      blocks.push(text(`390px 휴대폰 화면 ${i + 1}/${t.tiles.length} (위에서 ${x.from}–${x.to}px, 한 화면은 844px).`), image(x.data));
      images++;
    }
  }
  const others = (m.shots ?? []).filter((s) => s.file !== m.primary && s.thumb).slice(0, 3);
  for (const [i, s] of others.entries()) {
    blocks.push(text(`같은 결과물의 다른 HTML 파일 ${i + 1}/${others.length}의 1440px 첫 화면:`), image(readFileSync(join(dir, s.thumb)).toString("base64")));
    images++;
  }
  const reply = existsSync(join(dir, "response.md")) ? readFileSync(join(dir, "response.md"), "utf8").trim() : "";
  const ending = [
    "## 만든 모델의 마지막 답변", clip(reply, REPLY_MAX) || "(없음)",
    `이제 ${rub.criteria.filter((c) => !c.auto).map((c) => c.id).join(", ")} 기준을 채점하라.`,
  ];
  const d = isDeck ? m.checks?.deck : null;
  if (isStage) {
    const words = (m.checks?.stage?.frames ?? []).map((x) => `${x.label}: ${x.text || "(없음)"}`).join("\n");
    blocks.push(text(["## 화면마다 보이는 글자 (캔버스 위에 겹친 글자. 캔버스 안에 그린 글자는 그림에서 본다)", clip(words, TEXT_MAX) || "(없음)", ...ending].join("\n\n")));
    return { blocks, images, textChars: words.length };
  }
  // A deck's text is read slide by slide while stepping through it (check.mjs), with the speaker notes found.
  const t = d?.perSlide
    ? { visible: d.perSlide.map((s) => `${s.n}장: ${s.text}`).join("\n"), hidden: d.notes.samples.join("\n") }
    : await pageText(dir, m.primary);
  blocks.push(text([
    ...(d?.perSlide
      ? ["## 장별 글 (각 장의 마지막 단계에서 화면에 보이는 글)", clip(t.visible, TEXT_MAX) || "(없음)",
        "## 발표자 노트 (페이지에서 찾은 것)", clip(t.hidden, HIDDEN_MAX) || "(찾지 못함)"]
      : ["## 페이지 글 (처음 열었을 때 보이는 글)", clip(t.visible, TEXT_MAX) || "(없음)",
        "## 숨은 글 (탭, 단계, 대화상자 안)", clip(t.hidden, HIDDEN_MAX) || "(없음)"]),
    ...ending,
  ].join("\n\n")));
  return { blocks, images, textChars: t.visible.length + t.hidden.length };
}

function schema(rub) {
  const ids = rub.criteria.filter((c) => !c.auto).map((c) => c.id);
  const one = { type: "object", additionalProperties: false, required: ["score", "note"], properties: { score: { type: "number", minimum: 1, maximum: 5 }, note: { type: "string" } } };
  return {
    type: "object", additionalProperties: false, required: ["scores", "summary"],
    properties: { scores: { type: "object", additionalProperties: false, required: ids, properties: Object.fromEntries(ids.map((id) => [id, one])) }, summary: { type: "string" } },
  };
}

// ---------- one call ----------
function killTree(child) {
  if (!child.pid) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
  else child.kill("SIGKILL");
}

/** One call of the evaluation model: its scores, or why there are none. */
async function call(r, ev) {
  const work = mkdtempSync(join(tmpdir(), "dsb-judge-"));
  const cli = [
    "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
    "--model", judge.modelId, "--effort", judge.effort,
    "--system-prompt", SYSTEM, "--tools", "", "--json-schema", JSON.stringify(schema(r.rub)),
    "--no-session-persistence", "--setting-sources", "project", "--strict-mcp-config", "--disable-slash-commands",
    "--max-budget-usd", String(judge.budget),
  ];
  const child = spawn(bin, cli, { cwd: work, stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, CLAUDE_CODE_DISABLE_TERMINAL_TITLE: "1" } });
  let buf = "";
  let stderr = "";
  let result = null;
  let init = null;
  let limit = null;
  const handle = (line) => {
    if (!line.trim()) return;
    let e;
    try { e = JSON.parse(line); } catch { return; }
    if (e.type === "system" && e.subtype === "init") init = e;
    if (e.type === "rate_limit_event" && e.rate_limit_info?.status === "rejected") {
      limit = { type: e.rate_limit_info.rateLimitType, resetsAt: e.rate_limit_info.resetsAt ? new Date(e.rate_limit_info.resetsAt * 1000).toISOString() : null };
    }
    if (e.type === "result") result = e;
  };
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (d) => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { handle(buf.slice(0, i)); buf = buf.slice(i + 1); } });
  child.stderr.on("data", (d) => { stderr += d; });
  child.on("error", (e) => { stderr += e.message; });
  child.stdin.on("error", (e) => { stderr += e.message; });
  child.stdin.end(JSON.stringify({ type: "user", message: { role: "user", content: ev.blocks } }) + "\n");
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; killTree(child); }, judge.timeoutMin * 60_000);
  const code = await new Promise((res) => child.on("close", res));
  clearTimeout(timer);
  handle(buf);
  rmSync(work, { recursive: true, force: true });

  if (limit && !result?.structured_output) return { status: "limit", limit };
  const out = result?.structured_output ?? (() => { try { return JSON.parse(result?.result ?? ""); } catch { return null; } })();
  if (!out?.scores) {
    return { status: timedOut ? "timeout" : "error", error: (result?.result || stderr || `exit code ${code}`).slice(-600) };
  }
  const scores = {};
  for (const c of r.rub.criteria.filter((x) => !x.auto)) {
    const s = out.scores[c.id];
    if (typeof s?.score !== "number") return { status: "error", error: `no score for ${c.id}` };
    scores[c.id] = { score: Math.min(5, Math.max(1, roundHalf(s.score))), note: String(s.note ?? "").trim() };
  }
  const u = result.usage ?? {};
  return {
    status: "ok", scores, summary: String(out.summary ?? "").trim(), modelResolved: init?.model ?? null,
    thinkingTokens: u.output_tokens_details?.thinking_tokens ?? null,
    usage: { input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0 },
    costUsd: result.total_cost_usd ?? null, durationMs: result.duration_ms ?? null,
  };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

/** Samples of one run: each criterion's median, with the note of a sample that gave it. */
function combine(rub, samples) {
  const ids = rub.criteria.filter((x) => !x.auto).map((c) => c.id);
  const mid = Object.fromEntries(ids.map((id) => [id, median(samples.map((s) => s.scores[id].score))]));
  // The sample that agrees with the most medians gives the summary, and its notes wherever it agrees.
  const agree = (s) => ids.filter((id) => s.scores[id].score === mid[id]).length;
  const rep = samples.reduce((best, s) => (agree(s) > agree(best) ? s : best));
  const scores = Object.fromEntries(ids.map((id) => {
    const from = rep.scores[id].score === mid[id] ? rep : samples.find((s) => s.scores[id].score === mid[id]);
    return [id, { score: mid[id], note: from.scores[id].note }];
  }));
  return { scores, summary: rep.summary };
}

async function score(r) {
  const ev = await evidence(r);
  const n = r.rub.samples ?? 1;
  const got = [];
  // One after another, so the later calls read the same evidence from the prompt cache.
  for (let i = 0; i < n; i++) {
    const res = await call(r, ev);
    if (res.status !== "ok") return res;
    got.push(res);
  }
  const { scores, summary } = n > 1 ? combine(r.rub, got) : got[0];
  const total = (f) => (got.some((s) => f(s) != null) ? got.reduce((a, s) => a + (f(s) ?? 0), 0) : null);
  const e = {
    rubric: r.rub.id, scores, summary,
    judge: {
      model: judge.model, modelId: judge.modelId, modelResolved: got[0].modelResolved, effort: judge.effort, thinking: "adaptive",
      thinkingTokens: total((s) => s.thinkingTokens), claudeVersion: version, prompt: PROMPT_HASH, rubric: rubricHash(r.rub),
      ...(n > 1 ? { samples: n } : {}),
    },
    input: { primary: r.m.primary, primaryHash: r.primaryHash, images: ev.images, textChars: ev.textChars },
    usage: Object.fromEntries(["input", "output", "cacheRead", "cacheWrite"].map((k) => [k, total((s) => s.usage[k])])),
    costUsd: total((s) => s.costUsd), durationMs: total((s) => s.durationMs), at: new Date().toISOString(),
    ...(n > 1 ? { samples: got.map((s) => ({ scores: s.scores, summary: s.summary, thinkingTokens: s.thinkingTokens, costUsd: s.costUsd, durationMs: s.durationMs })) } : {}),
  };
  if (trial) e.trial = { hiddenAnchors: r.rub.anchors.map((a) => a.run).filter((a) => a === r.id || hiddenAnchors.has(a)) };
  writeFileSync(trial ? join(trial, `${r.id}.json`) : join(r.dir, "eval.json"), JSON.stringify(e, null, 2));
  return { status: "ok", eval: e };
}

// ---------- pool ----------
let next = 0;
let done = 0;
let stopped = null;
const results = [];
async function worker() {
  while (next < todo.length && !stopped) {
    const r = todo[next++];
    let res;
    try { res = await score(r); } catch (e) { res = { status: "crash", error: String(e?.stack ?? e).slice(0, 600) }; }
    done++;
    results.push(res);
    if (res.status === "ok") {
      const s = runScores(r.rub, res.eval, r.m.checks);
      const crit = Object.entries(res.eval.scores).map(([k, v]) => `${k}=${v.score}`).join(" ");
      const each = res.eval.samples ? `  (${res.eval.samples.length}회 ${res.eval.samples.map((x) => runScores(r.rub, x, r.m.checks)?.score ?? "?").join(" · ")})` : "";
      console.log(`✔ ${String(s?.score ?? "?").padStart(5)}  ${r.id}  ${crit}${each}  $${res.eval.costUsd?.toFixed(2) ?? "?"} ${Math.round((res.eval.durationMs ?? 0) / 1000)}s  (${done}/${todo.length})`);
    } else {
      console.log(`✘ ${res.status.padEnd(7)} ${r.id}  (${done}/${todo.length})\n    ${String(res.error ?? "").split("\n").slice(-3).join("\n    ")}`);
      if (res.status === "limit") {
        stopped = res.limit;
        console.log(`\n⏸ Usage limit (${res.limit.type ?? "?"}), reset: ${res.limit.resetsAt ? new Date(res.limit.resetsAt).toLocaleString() : "unknown"}. Run the same command after the reset; scored runs are kept.`);
      }
    }
  }
}
await Promise.all(Array.from({ length: Math.min(judge.concurrency, todo.length) }, worker));
await browser.close();
server.close();

const ok = results.filter((x) => x.status === "ok");
const cost = ok.reduce((a, x) => a + (x.eval.costUsd ?? 0), 0);
const left = todo.length - ok.length;
console.log(`\nScored ${ok.length}/${todo.length} · $${cost.toFixed(2)}${left ? ` · ${left} still waiting for an evaluation (run the same command again)` : ""}.`);
