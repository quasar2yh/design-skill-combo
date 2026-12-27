// Data, state and views of the gallery. shell.js builds a medium page's shell (sidebar, filters, tray) and mounts the views from here;
// the 평가 view lives in eval-view.js and the 토너먼트 view in tournament.js.
import { MODE_NAMES, modeName, picksSkill, rubricOf, runScores, setupName } from "./eval.js";
export const $ = (s, el = document) => el.querySelector(s);
export const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k.startsWith("aria-")) { el.setAttribute(k, String(v)); continue; }
    if (v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k instanceof Node ? k : document.createTextNode(k));
  return el;
};

// ---------- names ----------
// The sidebar groups follow the categories of evals/rubrics.json; this list is only the fallback.
export const CATEGORIES = [
  { id: "blueprint", label: "설계도", prompts: ["diagram", "repo-diagram", "mermaid-redraw"] },
  { id: "explain", label: "설명", prompts: ["explainer"] },
  { id: "data", label: "데이터", prompts: ["data-chart"] },
  { id: "uxui", label: "UX/UI 설계", prompts: ["wireframe", "prototype", "landing"] },
  { id: "slides-lesson", label: "슬라이드 · 교육", prompts: ["slides-lesson-brief", "slides-lesson-full"] },
  { id: "slides-earnings", label: "슬라이드 · 실적", prompts: ["slides-earnings-brief", "slides-earnings-full"] },
  { id: "slides-proposal", label: "슬라이드 · 제안서", prompts: ["slides-proposal-brief", "slides-proposal-full"] },
  { id: "slides-trend", label: "슬라이드 · 트렌드", prompts: ["slides-trend-brief", "slides-trend-full"] },
  { id: "game", label: "게임", prompts: ["runner", "shooter", "siege"].flatMap((x) => [`game-${x}-brief`, `game-${x}-full`]) },
  { id: "scene", label: "애니메이션 장면", prompts: ["dragon", "chilseok", "temple", "neon", "earbuds", "penguin", "abstract"].flatMap((x) => [`scene-${x}-brief`, `scene-${x}-full`]) },
];
export const PROMPT_NAMES = {
  wireframe: "와이어프레임", prototype: "프로토타입", landing: "랜딩 페이지",
  diagram: "아키텍처", "repo-diagram": "코드 구조", "mermaid-redraw": "Mermaid",
  explainer: "규칙 설명", "data-chart": "데이터 차트",
  "slides-lesson-brief": "교육 · 간단", "slides-lesson-full": "교육 · 구체",
  "slides-earnings-brief": "실적 · 간단", "slides-earnings-full": "실적 · 구체",
  "slides-proposal-brief": "제안서 · 간단", "slides-proposal-full": "제안서 · 구체",
  "slides-trend-brief": "트렌드 · 간단", "slides-trend-full": "트렌드 · 구체",
  "game-runner-brief": "숲길 러너 · 간단", "game-runner-full": "숲길 러너 · 구체",
  "game-shooter-brief": "드론 슈터 · 간단", "game-shooter-full": "드론 슈터 · 구체",
  "game-siege-brief": "투석기 퍼즐 · 간단", "game-siege-full": "투석기 퍼즐 · 구체",
  "scene-dragon-brief": "깨어나는 용 · 간단", "scene-dragon-full": "깨어나는 용 · 구체",
  "scene-chilseok-brief": "칠석 · 간단", "scene-chilseok-full": "칠석 · 구체",
  "scene-temple-brief": "신전 원테이크 · 간단", "scene-temple-full": "신전 원테이크 · 구체",
  "scene-neon-brief": "네온 도시 · 간단", "scene-neon-full": "네온 도시 · 구체",
  "scene-earbuds-brief": "이어폰 광고 · 간단", "scene-earbuds-full": "이어폰 광고 · 구체",
  "scene-penguin-brief": "펭귄 · 간단", "scene-penguin-full": "펭귄 · 구체",
  "scene-abstract-brief": "추상 · 간단", "scene-abstract-full": "추상 · 구체",
};
const VIEWS = [
  { id: "gallery", label: "갤러리" },
  { id: "compare", label: "나란히 비교" },
  { id: "eval", label: "평가" },
  { id: "tournament", label: "토너먼트" },
];
const OLD_VIEWS = { table: "eval", blind: "tournament" };
const DIMS = [
  { key: "variant", label: "스킬 구성" },
  { key: "mode", label: "방식" },
  { key: "model", label: "모델" },
  { key: "effort", label: "effort" },
];
export const PRESETS = {
  all: { label: "전체", f: {} },
  skills: { label: "스킬 비교", hint: "Opus 5.5 · high", f: { model: ["opus"], effort: ["high"] } },
  skills56: { label: "스킬 비교", hint: "Opus 5.6 · max", f: { model: ["opus-5.6"], effort: ["max"] } },
  models: { label: "모델 비교", hint: "스킬 없음 · high", f: { variant: ["baseline"], mode: ["basic"], effort: ["high"] } },
  effort: { label: "effort 비교", hint: "Opus 5.5 · 스킬 없음", f: { variant: ["baseline"], mode: ["basic"], model: ["opus"] } },
};
export const presetName = (k) => PRESETS[k].label + (PRESETS[k].hint ? ` (${PRESETS[k].hint})` : "");
export const MAX_SEL = 4;

// ---------- data ----------
// DATA and RUNS hold the prompts and runs of this page's medium; ALL is the whole index (every medium), for the strip.
export let DATA = null;
export let RUNS = [];
export let ALL = null;
let ROOT = "";
let renderFn = () => {};
// scope and lens belong to the 평가 view: one prompt or its whole category, and which ranking. champ is a champion
// someone shared in a link (#champ=<run id>), read once by the tournament view.
export const S = { prompt: null, view: "gallery", f: { variant: new Set(), mode: new Set(), model: new Set(), effort: new Set() }, sel: [], cmpMode: "live", focus: null, scope: "prompt", lens: "overall", champ: null };

export function onRender(fn) { renderFn = fn; }
export function render() { writeHash(); renderFn(); }

// Called with the prompt an address names; it sends the reader to that prompt's own medium page when that is not this
// one and answers whether it did (docs/media.js pageFor).
let leave = () => false;

/**
 * Loads results/index.json. `root` leads from the page to docs/. A medium page (`medium`: an id of MEDIA) keeps
 * only that medium's prompts and runs. `away(prompt)` is called on load and on every hash change; when it sends the
 * reader elsewhere, load resolves to false and nothing is drawn.
 */
export async function load(root = "", medium = null, away = null) {
  ROOT = root;
  if (away) leave = away;
  ALL = await fetch(root + "results/index.json").then((r) => r.json());
  const named = readHash();
  if (leave(S.prompt)) return false;
  const prompts = ALL.prompts.filter((p) => !medium || p.medium === medium);
  RUNS = ALL.runs.filter((r) => prompts.some((p) => p.id === r.prompt));
  DATA = { ...ALL, prompts, runs: RUNS };
  if (!DATA.prompts.some((p) => p.id === S.prompt)) S.prompt = categories()[0]?.prompts[0]?.id ?? DATA.prompts[0]?.id;
  if (!views().some((v) => v.id === S.view)) S.view = "gallery";
  if (!named && needsGate(S.prompt)) S.view = "tournament";
  return true;
}

export const promptName = (id) => PROMPT_NAMES[id] || id;
export const promptOf = (id = S.prompt) => DATA.prompts.find((p) => p.id === id);
export const categoryOf = (id = S.prompt) => categories().find((c) => c.prompts.some((p) => p.id === id));
export function categories() {
  const groups = DATA.evaluation?.rubrics?.length ? DATA.evaluation.rubrics.map((r) => ({ id: r.id, label: r.label, prompts: r.prompts })) : CATEGORIES;
  const known = new Set(groups.flatMap((c) => c.prompts));
  const has = (id) => DATA.prompts.some((p) => p.id === id);
  const item = (id) => ({ id, name: promptName(id), count: RUNS.filter((r) => r.prompt === id).length });
  const out = groups.map((c) => ({ ...c, prompts: c.prompts.filter(has).map(item) })).filter((c) => c.prompts.length);
  const rest = DATA.prompts.map((p) => p.id).filter((id) => !known.has(id));
  if (rest.length) out.push({ id: "other", label: "기타", prompts: rest.map(item) });
  return out;
}

// ---------- formatting ----------
const MODEL_NAMES = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
export const modelName = (r) => { const m = /claude-(\w+)-(\d+)-(\d+)/.exec(r.modelId || ""); return m ? `${MODEL_NAMES[m[1]] || m[1]} ${m[2]}.${m[3]}` : r.model; };
export const variantLabel = (v) => DATA.variants[v]?.label || v;
/** A run's skill setup; runLabel adds how it was asked, for the places without a badge. */
export const skillLabel = (r) => setupName(DATA.variants, r) + (r.rep > 1 ? ` #${r.rep}` : "");
export const runLabel = (r) => [skillLabel(r), modeName(r)].filter(Boolean).join(" · ");
export const fmtTime = (ms) => ms == null ? "–" : ms < 60000 ? `${Math.round(ms / 1000)}초` : `${(ms / 60000).toFixed(1)}분`;
export const fmtCost = (c) => c == null ? "–" : `$${c.toFixed(c < 0.1 ? 3 : 2)}`;
export const fmtK = (n) => n == null ? "–" : n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n);
export const statusLabel = (r) => r.status === "ok" ? "성공" : r.status === "limit" || r.rateLimited ? "사용 한도" : r.status === "timeout" ? "시간 초과" : "실패";
// Same as AUX_HTML in scripts/lib.mjs: pages a skill writes for its own checks or copies from its kit.
const AUX_HTML = /(visual-check|preview|review-\d|[./-]check\.html|snapshot|\/gate\/|(^|\/)(\.|dot-)taste-skill\/|(^|\/)assets\/.+\.html?$)/i;
// Of a game or a scene only its primary page: its other HTML is source, which shows nothing without the build tool.
const isStage = (medium) => ["games", "scenes"].includes(medium);
export const htmlFiles = (r) => (r.files || []).filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path) && (f.path === r.primary || (!isStage(promptOf(r.prompt)?.medium) && !AUX_HTML.test(f.path))));
export const shotFor = (r, file = r.primary) => (r.shots || []).find((s) => s.file === file && s.thumb) || (r.shots || []).find((s) => s.thumb);
export const thumbUrl = (r) => { const s = shotFor(r); return s ? ROOT + r.base + s.thumb : null; };
export const pageUrl = (r, file = r.primary) => file ? ROOT + r.base + file : null;
export const runUrl = (r, rel) => ROOT + r.base + rel;
export const runTitle = (r) => {
  const p = promptRuns();
  const same = (k) => p.every((x) => x[k] === r[k]);
  return [runLabel(r), same("model") ? null : modelName(r), same("effort") ? null : r.effort].filter(Boolean).join(" · ");
};
export const runMeta = (r) => `${modelName(r)} · effort ${r.effort}`;

// ---------- evaluation ----------
export const rubrics = () => DATA.evaluation?.rubrics ?? [];
export const rubricFor = (prompt = S.prompt) => rubricOf(rubrics(), prompt);
/** The tabs of this page: 평가 only where the medium's prompts are scored. */
export const views = () => VIEWS.filter((v) => v.id !== "eval" || DATA.prompts.some((p) => rubricFor(p.id)));
/** Criterion scores and the overall score of a run, or null while it waits for an evaluation (none yet, or out of date). */
export function scoresOf(r) {
  if (!r?.eval || r.eval.stale) return null;
  return runScores(rubricFor(r.prompt), r.eval, r.checks);
}
export const scoreOf = (r) => scoresOf(r)?.score ?? null;
export const fmtScore = (s) => (s == null ? "평가 대기" : `${s.toFixed(1)}점`);
export function scoreTag(r, cls = "tag") {
  if (r.status !== "ok" || !rubricFor(r.prompt)) return null;
  const s = scoreOf(r);
  return h("span", { class: `${cls} ${s == null ? "is-wait" : "is-score"}`, title: s == null ? "아직 평가하지 않았거나 평가가 오래됐습니다" : `${rubricFor(r.prompt).label} 기준 종합 점수 (100점 만점)` }, s == null ? "평가 대기" : `평가 ${s.toFixed(1)}`);
}

// ---------- tournament record ----------
// This browser's tournament for a prompt (tournament.js keeps the game in it). A prompt opened for the first time
// starts at the tournament so the results are judged before the scores are seen; `seen` marks that it was offered.
export const TOUR_KEY = (prompt) => `dsb-tournament:${prompt}`;
export function tourRecord(prompt) {
  try { return JSON.parse(localStorage.getItem(TOUR_KEY(prompt)) ?? "null") ?? {}; } catch { return {}; }
}
export function setTourRecord(prompt, patch) { localStorage.setItem(TOUR_KEY(prompt), JSON.stringify({ ...tourRecord(prompt), ...patch })); }
const needsGate = (prompt) => { const r = tourRecord(prompt); return !r.game && !r.seen && !r.champion; };

/** Whether this prompt's pages scroll. A game or an animation scene fills one screen and runs on its own. */
export const scrolls = () => !isStage(promptOf()?.medium);

export function checkTag(r, cls = "tag") {
  const c = r.checks;
  if (!c?.total) return null; // not checked, or a prompt without a checklist (animation scenes)
  const all = c.passed === c.total;
  const miss = c.items.filter((i) => !i.ok).map((i) => i.label).join(", ");
  return h("span", { class: `${cls} ${all ? "is-pass" : "is-miss"}`, title: all ? "프롬프트 요구 항목이 모두 결과물에 있음" : "빠진 항목: " + miss }, `요구 ${c.passed}/${c.total}`);
}
/** How many messages a run was sent. Only an FSS run has 단계 (GLOSSARY.md). */
const stepCount = (r) => `${r.steps}${r.mode === "fss" ? "단계" : "개"}`;
/** The FSS or step-prompt badge of a run, null for a basic one. */
export function modeTag(r, cls = "tag") {
  if (r.mode === "basic") return null;
  const fss = r.mode === "fss";
  return h("span", { class: `${cls} ${fss ? "is-fss" : "is-steps"}`, title: fss ? "Full skill stack: 프롬프트 뒤에 하위 스킬을 하나씩 차례로 불러 고친 결과" : `${r.stepsOf}의 단계 프롬프트를 스킬 없이 보낸 결과` },
    h("b", {}, MODE_NAMES[r.mode]), ["", r.stepsOf, r.steps && stepCount(r)].filter((x) => x != null).join(" "));
}
export function skillTags(r, cls = "tag") {
  const out = [];
  if (r.runner === "codex") {
    if (r.codexInvoke) out.push(h("span", { class: `${cls} is-skill`, title: "프롬프트에서 지정한 스킬 또는 명령" }, r.codexInvoke));
    for (const name of r.skillReads ?? []) {
      out.push(h("span", { class: `${cls} is-skill`, title: "실행 로그에서 확인한 SKILL.md 읽기" }, `읽기 · ${name}`));
    }
    if (!out.length) out.push(h("span", { class: `${cls} is-none` }, picksSkill(DATA.variants, r) ? "읽기 기록 없음" : "스킬 없음"));
    return out;
  }
  if (r.invoke) out.push(h("span", { class: `${cls} is-skill`, title: "슬래시 명령으로 강제 호출" }, "/" + r.invoke.split(":").pop()));
  for (const s of new Set(r.skillCalls || [])) if (!r.invoke || !s.endsWith(r.invoke.split(":").pop())) out.push(h("span", { class: `${cls} is-skill`, title: "모델이 스스로 호출" }, "→ " + s.split(":").pop()));
  if (!out.length) out.push(h("span", { class: `${cls} is-none` }, picksSkill(DATA.variants, r) ? "스킬 안 부름" : "스킬 없음"));
  return out;
}

// ---------- state <-> URL ----------
/** Reads the address; returns whether it named a view (a link to a view is followed, not sent to the tournament). */
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get("p")) S.prompt = p.get("p");
  if (p.get("view")) S.view = OLD_VIEWS[p.get("view")] ?? p.get("view");
  if (p.get("sel")) S.sel = p.get("sel").split(",").filter(Boolean);
  if (p.get("focus")) S.focus = p.get("focus");
  if (p.get("scope") === "category") S.scope = "category";
  if (p.get("lens")) S.lens = p.get("lens");
  if (p.get("champ")) S.champ = p.get("champ");
  for (const d of DIMS) if (p.get(d.key)) S.f[d.key] = new Set(p.get(d.key).split(","));
  return p.has("view");
}
function writeHash() {
  const p = new URLSearchParams({ p: S.prompt, view: S.view });
  if (S.sel.length) p.set("sel", S.sel.join(","));
  if (S.focus) p.set("focus", S.focus);
  if (S.view === "eval" && S.scope === "category") p.set("scope", "category");
  if (S.view === "eval" && S.lens !== "overall") p.set("lens", S.lens);
  for (const d of DIMS) if (S.f[d.key].size) p.set(d.key, [...S.f[d.key]].join(","));
  history.replaceState(null, "", "#" + p);
}
// The page writes its own state with replaceState, which fires no event. A hash typed into the address bar or a
// gallery link opened in the same tab does fire hashchange: show what it names.
addEventListener("hashchange", () => {
  if (!DATA) return;
  const before = S.prompt;
  S.view = "gallery"; S.sel = []; S.focus = null; S.scope = "prompt"; S.lens = "overall";
  for (const d of DIMS) S.f[d.key] = new Set();
  const named = readHash();
  if (leave(S.prompt)) return;
  if (!DATA.prompts.some((p) => p.id === S.prompt)) S.prompt = before;
  if (!views().some((v) => v.id === S.view)) S.view = "gallery";
  if (!named && needsGate(S.prompt)) S.view = "tournament";
  render();
});

// ---------- navigation ----------
/** Shows a prompt, or with `mode` only its runs of that mode. */
export function setPrompt(id, mode) {
  const same = id === S.prompt;
  if (same && !mode && !S.f.mode.size) return;
  if (!same) {
    S.prompt = id; S.sel = []; S.focus = null;
    if (needsGate(id)) S.view = "tournament";
  }
  for (const d of DIMS) S.f[d.key] = new Set(d.key === "mode" && mode ? [mode] : []);
  render();
}
export function setView(v) { S.view = v; render(); }

// ---------- filters ----------
// An empty set means "every value". The UI always shows each value as on or off, so "all" never looks like "none".
export const promptRuns = () => RUNS.filter((r) => r.prompt === S.prompt);
const order = (key) => key === "variant" ? Object.keys(DATA.variants) : key === "mode" ? Object.keys(MODE_NAMES) : key === "model" ? Object.keys(DATA.models) : DATA.efforts;
const valueName = (key, v) => key === "variant" ? variantLabel(v) : key === "mode" ? MODE_NAMES[v] : key === "model" ? modelName({ modelId: DATA.models[v], model: v }) : v;
const valuesOf = (key) => order(key).filter((v) => promptRuns().some((r) => r[key] === v));
export const isOn = (key, v) => !S.f[key].size || S.f[key].has(v);
export const visibleRuns = () => promptRuns().filter((r) => DIMS.every((d) => isOn(d.key, r[d.key])));
export function sortRuns(rs) {
  const vo = order("variant"), mo = order("model"), eo = order("effort"), wo = order("mode");
  return rs.slice().sort((a, b) => vo.indexOf(a.variant) - vo.indexOf(b.variant) || mo.indexOf(a.model) - mo.indexOf(b.model) || eo.indexOf(a.effort) - eo.indexOf(b.effort) || wo.indexOf(a.mode) - wo.indexOf(b.mode) || (a.rep || 1) - (b.rep || 1));
}
/** The modes of a prompt's runs, for the sidebar entries under it. Empty when every run is basic. */
export function promptModes(id) {
  const rs = RUNS.filter((r) => r.prompt === id);
  if (rs.every((r) => r.mode === "basic")) return [];
  return Object.entries(MODE_NAMES).map(([v, name]) => ({ v, name, count: rs.filter((r) => r.mode === v).length, on: id === S.prompt && S.f.mode.size === 1 && S.f.mode.has(v) })).filter((m) => m.count);
}
export function filterRows() {
  return DIMS.map((d) => {
    const vals = valuesOf(d.key);
    if (vals.length < 2) return null;
    return {
      ...d, all: !S.f[d.key].size,
      items: vals.map((v) => ({ v, name: valueName(d.key, v), on: isOn(d.key, v), count: promptRuns().filter((r) => r[d.key] === v).length })),
    };
  }).filter(Boolean);
}
export function toggleFilter(key, v) {
  const vals = valuesOf(key);
  const cur = S.f[key].size ? new Set(S.f[key]) : new Set(vals);
  if (cur.has(v)) { if (cur.size === 1) return false; cur.delete(v); } else cur.add(v);
  S.f[key] = cur.size === vals.length ? new Set() : cur;
  render();
  return true;
}
export function onlyFilter(key, v) { S.f[key] = new Set([v]); render(); }
export function resetFilter(key) { S.f[key] = new Set(); render(); }
export function resetFilters() { for (const d of DIMS) S.f[d.key] = new Set(); render(); }
export function applyPreset(name) {
  for (const d of DIMS) {
    const want = (PRESETS[name].f[d.key] || []).filter((v) => valuesOf(d.key).includes(v));
    S.f[d.key] = new Set(want.length === valuesOf(d.key).length ? [] : want);
  }
  render();
}
// A preset fits a prompt only when the prompt has every value the preset asks for.
const presetFits = (name) => DIMS.every((d) => (PRESETS[name].f[d.key] || []).every((v) => valuesOf(d.key).includes(v)));
const presetFilters = (name) => Object.fromEntries(DIMS.map((d) => {
  const want = (PRESETS[name].f[d.key] || []).filter((v) => valuesOf(d.key).includes(v));
  return [d.key, want.length === valuesOf(d.key).length ? [] : want];
}));
// The preset whose filters equal the current ones, or null ("직접 고름").
export function activePreset() {
  for (const name of Object.keys(PRESETS).filter(presetFits)) {
    const f = presetFilters(name);
    if (DIMS.every((d) => f[d.key].length === S.f[d.key].size && f[d.key].every((v) => S.f[d.key].has(v)))) return name;
  }
  return null;
}
// Presets that change something on this prompt (a preset that equals "전체" here is left out).
export function usefulPresets() {
  return Object.keys(PRESETS).filter(presetFits).filter((name) => {
    if (name === "all") return true;
    const f = presetFilters(name);
    const n = promptRuns().filter((r) => DIMS.every((d) => !f[d.key].length || f[d.key].includes(r[d.key]))).length;
    return n > 1 && n < promptRuns().length;
  });
}
export function filterSummary() {
  // text: what is still shown; hidden: what the filter took away (the part a reader needs to see).
  return DIMS.filter((d) => S.f[d.key].size).map((d) => ({
    key: d.key, label: d.label,
    text: [...S.f[d.key]].map((v) => valueName(d.key, v)).join(", "),
    hidden: valuesOf(d.key).filter((v) => !S.f[d.key].has(v)).map((v) => valueName(d.key, v)),
  }));
}

// ---------- selection ----------
export const isSel = (id) => S.sel.includes(id);
export function toggleSel(id) {
  if (isSel(id)) S.sel = S.sel.filter((x) => x !== id);
  else if (S.sel.length < MAX_SEL) S.sel = [...S.sel, id];
  else return false;
  render();
  return true;
}
export function clearSel() { S.sel = []; render(); }
export const selRuns = () => S.sel.map((id) => RUNS.find((r) => r.id === id)).filter(Boolean);

// ---------- live page, scaled to fit ----------
/** A scene is asked for as a 16:9 screen: show it in that shape. Every other page fills the space it gets. */
const wide = () => promptOf()?.medium === "scenes";
export function scaledFrame(src, width = 1440) {
  if (wide()) width = 1440;
  const wrap = h("div", { class: "frame-wrap" });
  const frame = h("iframe", { src, loading: "lazy", width, title: "결과 페이지" });
  wrap.append(frame);
  const fit = () => {
    const vp = wrap.parentElement; if (!vp) return;
    const height = wide() ? (width * 9) / 16 : null;
    const s = height ? Math.min(vp.clientWidth / width, vp.clientHeight / height) : vp.clientWidth / width;
    frame.style.transform = `scale(${s})`;
    frame.style.height = `${height ?? vp.clientHeight / s}px`;
    if (height) { frame.style.left = `${(vp.clientWidth - width * s) / 2}px`; frame.style.top = `${(vp.clientHeight - height * s) / 2}px`; }
    wrap.style.height = `${vp.clientHeight}px`;
  };
  new ResizeObserver(fit).observe(wrap);
  requestAnimationFrame(fit);
  return wrap;
}

// ---------- compare ----------
export function compareColumn(r, opts = {}) {
  const files = htmlFiles(r);
  let file = r.primary || files[0]?.path;
  const vp = h("div", { class: "viewport" });
  const fill = () => {
    vp.replaceChildren();
    if (!file) { vp.append(h("div", { class: "empty" }, "HTML 결과물 없음")); return; }
    const shot = (r.shots || []).find((s) => s.file === file && s.full);
    if (S.cmpMode === "shot" && shot) vp.append(h("img", { src: runUrl(r, shot.full), alt: "" }));
    else vp.append(scaledFrame(runUrl(r, file)));
  };
  fill();
  const head = h("header", { class: "col-head" },
    h("div", { class: "col-row" },
      opts.badge ? h("span", { class: "col-badge" }, opts.badge) : null,
      h("h3", {}, opts.title ?? runTitle(r)),
      opts.close ? h("button", { class: "icon-btn", "aria-label": "비교에서 빼기", title: "비교에서 빼기", onclick: opts.close }, "×") : null),
    opts.hideMeta ? null : h("div", { class: "col-meta" },
      h("span", {}, fmtTime(r.durationMs ?? r.wallMs)), h("span", {}, fmtCost(r.costUsd)), scoreTag(r, "pill"), checkTag(r, "pill"), modeTag(r, "pill"), skillTags(r, "pill")),
    files.length > 1 ? h("select", { "aria-label": "파일", onchange: (e) => { file = e.target.value; fill(); } }, files.map((f) => h("option", { value: f.path, selected: f.path === file }, f.original))) : null);
  return h("div", { class: "col" }, head, vp);
}
// Keep columns at the same relative scroll position.
export function syncScroll(container, enabled = () => true) {
  let lock = false;
  const targets = () => [...container.querySelectorAll(".viewport")].map((vp) => {
    const f = vp.querySelector("iframe");
    if (!f) return { el: vp, get: () => vp.scrollTop / Math.max(1, vp.scrollHeight - vp.clientHeight), set: (x) => { vp.scrollTop = x * (vp.scrollHeight - vp.clientHeight); } };
    const se = () => { try { return f.contentDocument?.scrollingElement; } catch { return null; } };
    return { el: f, get: () => { const s = se(); return s ? s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight) : 0; }, set: (x) => { const s = se(); if (s) s.scrollTop = x * (s.scrollHeight - s.clientHeight); } };
  });
  const onScroll = (src) => {
    if (lock || !enabled()) return;
    lock = true;
    const all = targets();
    const me = all.find((t) => t.el === src);
    if (me) { const x = me.get(); for (const t of all) if (t !== me) t.set(x); }
    requestAnimationFrame(() => { lock = false; });
  };
  for (const vp of container.querySelectorAll(".viewport")) vp.addEventListener("scroll", () => onScroll(vp));
  const hook = (f) => { try { f.contentWindow.addEventListener("scroll", () => onScroll(f), { passive: true }); } catch { /* cross-origin */ } };
  for (const f of container.querySelectorAll("iframe")) f.addEventListener("load", () => hook(f));
}
let syncOn = true;
export function compareToolbar() {
  return h("div", { class: "cmp-tools" },
    h("div", { class: "seg", role: "radiogroup", "aria-label": "보기 방식" },
      ["live", "shot"].map((m) => h("button", { role: "radio", "aria-checked": S.cmpMode === m, onclick: () => { S.cmpMode = m; render(); } }, m === "live" ? "실제 페이지" : "스크린샷"))),
    scrolls() ? h("label", { class: "check" }, h("input", { type: "checkbox", checked: syncOn, onchange: (e) => { syncOn = e.target.checked; } }), " 스크롤 맞추기") : null);
}
export function renderCompare(v, { picker = true } = {}) {
  const rs = selRuns();
  const pick = picker ? h("select", { class: "add-select", "aria-label": "비교할 결과 추가", disabled: rs.length >= MAX_SEL, onchange: (e) => { if (e.target.value) toggleSel(e.target.value); } },
    h("option", { value: "" }, rs.length >= MAX_SEL ? `최대 ${MAX_SEL}개까지 비교합니다` : "＋ 결과 추가"),
    sortRuns(promptRuns()).filter((r) => !isSel(r.id)).map((r) => h("option", { value: r.id }, `${runLabel(r)} · ${modelName(r)} · ${r.effort}`))) : null;
  v.append(h("div", { class: "cmp-head" }, compareToolbar(), pick, rs.length ? h("button", { class: "btn btn-ghost", onclick: clearSel }, "선택 모두 비우기") : null));
  if (!rs.length) { v.append(h("div", { class: "empty" }, "비교할 결과를 골라 주세요. 갤러리에서 ‘비교 담기’를 누르거나 위 목록에서 고릅니다.")); return; }
  const grid = h("div", { class: "cmp", style: `grid-template-columns:repeat(${rs.length},minmax(0,1fr))` },
    rs.map((r, i) => compareColumn(r, { badge: i + 1, close: () => toggleSel(r.id) })));
  v.append(grid);
  syncScroll(grid, () => syncOn);
}

// ---------- detail dialog ----------
const DECK_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
export function openDetail(id) {
  const r = RUNS.find((x) => x.id === id);
  let dlg = $("#detail");
  if (!dlg) { dlg = h("dialog", { id: "detail", class: "detail", "aria-label": "결과 자세히" }); document.body.append(dlg); dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); }
  const files = htmlFiles(r);
  let file = r.primary || files[0]?.path;
  const frame = h("iframe", { class: wide() ? "wide" : null, src: pageUrl(r, file) || "about:blank", title: "결과물" });
  // A slide deck listens for keys in its own page: give it the focus once it loads, pass on the keys pressed while the
  // focus is still in the dialog, and let Escape inside it close the dialog.
  // A game takes the keyboard too, Escape included: it may be the game's own pause key.
  const deck = (r.shots || []).find((s) => s.file === file && s.deck)?.deck;
  const isGame = promptOf(r.prompt)?.medium === "games";
  const stageShot = (r.shots || []).find((s) => s.file === r.primary && s.stage);
  const win = () => { try { return frame.contentWindow?.document ? frame.contentWindow : null; } catch { return null; } };
  frame.addEventListener("load", () => {
    const w = win();
    if (!w || !(deck || stageShot)) return;
    if (deck) w.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented) dlg.close(); });
    w.focus();
  });
  dlg.onkeydown = (e) => {
    const w = win();
    if (!deck || !w || !DECK_KEYS.has(e.key) || e.target.closest?.("input, textarea, select")) return;
    e.preventDefault();
    w.focus();
    (w.document.activeElement ?? w.document.body).dispatchEvent(new w.KeyboardEvent("keydown", { key: e.key, code: e.code, bubbles: true, cancelable: true }));
  };
  const tabs = h("div", { class: "detail-tabs" });
  // replaceChildren writes a null as the text "null": leave the missing parts out.
  const drawTabs = () => tabs.replaceChildren(...[
    ...files.map((f) => h("button", { "aria-pressed": f.path === file, onclick: () => { file = f.path; frame.src = pageUrl(r, file); drawTabs(); } }, f.original)),
    deck ? h("span", { class: "fine" }, "← → 키로 넘기기") : null,
    isGame ? h("span", { class: "fine" }, "게임 화면을 클릭하면 키보드로 조작합니다") : null,
    h("span", { class: "push" }),
    file ? h("a", { class: "btn btn-sm", href: pageUrl(r, file), target: "_blank", rel: "noopener" }, "새 탭에서 열기") : null,
    h("button", { class: "btn btn-sm" + (isSel(r.id) ? " is-on" : ""), "aria-pressed": isSel(r.id), onclick: () => { toggleSel(r.id); drawTabs(); } }, isSel(r.id) ? "✓ 비교에 담김" : "비교 담기"),
    h("button", { class: "btn btn-sm", onclick: () => dlg.close() }, "닫기")].filter(Boolean));
  drawTabs();
  const resp = h("div", { class: "pre" }, "불러오는 중…");
  const cmd = h("div", { class: "pre" }, "불러오는 중…");
  const steps = r.steps ? h("ol", { class: "steps" }, h("li", { class: "fine" }, "불러오는 중…")) : null;
  const tools = Object.entries(r.toolCounts || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}`).join(", ") || "–";
  const side = h("div", { class: "detail-side" },
    h("p", { class: "eyebrow" }, `${categoryOf(r.prompt)?.label ?? ""} › ${promptName(r.prompt)}`),
    h("h2", {}, skillLabel(r)),
    h("p", { class: "fine" }, runMeta(r)),
    h("div", { class: "pills" }, modeTag(r, "pill"), skillTags(r, "pill"), scoreTag(r, "pill"), checkTag(r, "pill")),
    evalBlock(r),
    h("dl", { class: "kv" },
      h("dt", {}, "시간"), h("dd", {}, fmtTime(r.durationMs ?? r.wallMs)),
      h("dt", {}, "비용"), h("dd", {}, r.costUsd == null ? "–" : fmtCost(r.costUsd) + " (API 환산)"),
      h("dt", {}, "턴"), h("dd", {}, r.numTurns ?? "–"),
      h("dt", {}, "토큰"), h("dd", {}, `입력 ${fmtK(r.usage?.input)} · 출력 ${fmtK(r.usage?.output)} · 캐시 읽기 ${fmtK(r.usage?.cacheRead)} · 캐시 쓰기 ${fmtK(r.usage?.cacheWrite)}`),
      h("dt", {}, "도구 호출"), h("dd", {}, tools),
      h("dt", {}, r.runner === "codex" ? "Codex CLI" : "Claude Code"), h("dd", {}, r.codexVersion ?? r.claudeVersion)),
    r.checks?.total ? h("h3", {}, `요구 항목 ${r.checks.passed}/${r.checks.total}`) : null,
    r.checks?.total ? h("ul", { class: "checks" }, r.checks.items.map((i) => h("li", { class: i.ok ? "ok" : "no" }, h("span", { "aria-hidden": "true" }, i.ok ? "✓" : "✗"), " ", i.label, i.inCode ? h("span", { class: "fine" }, " (화면에는 안 나오고 코드에서 찾음)") : null))) : null,
    r.checks?.stage ? h("h3", {}, "측정") : null,
    r.checks?.stage ? h("p", { class: "fine" }, stageLine(r.checks.stage)) : null,
    stageShot ? h("h3", {}, `${isGame ? "같은 입력을 넣으며" : "정해진 시각에"} 찍은 화면 (${stageShot.stage.frames.length}장)`) : null,
    stageShot ? h("a", { class: "stage-sheet", href: runUrl(r, stageShot.full), target: "_blank", rel: "noopener", title: "크게 보기" }, h("img", { src: runUrl(r, stageShot.full), alt: stageShot.stage.frames.join(", "), loading: "lazy" })) : null,
    r.checks?.deck ? h("p", { class: "fine" }, deckLine(r.checks.deck)) : null,
    deck?.slides?.length ? h("h3", {}, `장별 이미지 (${deck.slides.length}장, 장마다 마지막 단계)`) : null,
    deck?.slides?.length ? h("div", { class: "deck-strip" }, deck.slides.map((s, i) =>
      h("a", { href: runUrl(r, s.img), target: "_blank", rel: "noopener", title: `${i + 1}장 · 단계 ${s.steps}개` },
        h("img", { src: runUrl(r, s.img), alt: `${i + 1}장`, loading: "lazy" }), h("span", {}, `${i + 1}장`)))) : null,
    deck?.stepsSheet ? h("p", { class: "fine" }, h("a", { href: runUrl(r, deck.stepsSheet), target: "_blank", rel: "noopener" }, `모든 단계 이미지 (${deck.steps}단계)`)) : null,
    r.steps ? h("h3", {}, `단계별 프롬프트 (${stepCount(r)})`) : null, steps,
    h("h3", {}, r.steps ? "단계별 응답" : "모델의 마지막 응답"), resp,
    h("h3", {}, "실행 명령"), cmd,
    h("p", { class: "fine" }, h("a", { href: runUrl(r, "transcript.jsonl"), target: "_blank", rel: "noopener" }, "트랜스크립트"), " · ", h("a", { href: runUrl(r, "meta.json"), target: "_blank", rel: "noopener" }, "meta.json"), " · ", h("a", { href: runUrl(r, "command.txt"), target: "_blank", rel: "noopener" }, "실행 명령")));
  dlg.replaceChildren(h("div", { class: "detail-grid" }, h("div", { class: "detail-main" }, tabs, frame), side));
  dlg.showModal();
  if (steps) fetch(runUrl(r, "meta.json")).then((x) => x.json()).then((m) => {
    steps.replaceChildren(...m.steps.map((s, i) => stepItem({ ...s, text: i ? s.text : "기본 프롬프트를 그대로 보냄" }, [fmtTime(s.durationMs), s.costUsd == null ? null : fmtCost(s.costUsd)])));
  }).catch(() => { steps.replaceChildren(h("li", { class: "fine" }, "(불러오지 못함)")); });
  fetch(runUrl(r, "response.md")).then((x) => x.ok ? x.text() : "(응답 없음)").then((t) => { resp.textContent = t || "(빈 응답)"; }).catch(() => { resp.textContent = "(불러오지 못함)"; });
  fetch(runUrl(r, "command.txt")).then((x) => x.ok ? x.text() : "–").then((t) => { cmd.textContent = t; }).catch(() => { cmd.textContent = "–"; });
}

// ---------- FSS steps ----------
/** One message of an FSS run: the skill it calls, what it is about, `facts` such as its time, and its whole text. */
function stepItem({ skill, ref, focus, text }, facts = []) {
  const name = skill ? `/${skill.split(":").pop()}` : ref;
  return h("li", {}, h("details", {},
    h("summary", {}, name ? h("code", {}, name) : null, h("span", { class: "step-focus" }, focus ?? "프롬프트"), h("span", { class: "step-facts" }, facts.filter(Boolean).join(" · "))),
    h("p", { class: "step-text" }, text)));
}
/** What each skill pack's FSS run sends for a prompt, every step's text included. Empty where no pack has steps. */
export function fssPanel(prompt = promptOf()) {
  const packs = Object.entries(prompt?.fss ?? {});
  if (!packs.length) return [];
  const pack = ([v, nos]) => {
    const { first, steps } = DATA.fss[v];
    const list = h("ol", { class: "steps" }, stepItem({ skill: first, focus: "구체 프롬프트", text: `/${first} 뒤에 위 프롬프트를 그대로 붙여 보냅니다.` }), nos.map((n) => stepItem(steps[prompt.medium][n])));
    const all = () => [...list.querySelectorAll("details")];
    const toggle = h("button", { class: "link-btn", onclick: () => { const open = all().some((d) => !d.open); for (const d of all()) d.open = open; } }, "모두 펼치기 · 접기");
    return h("details", { class: "fss-pack" }, h("summary", {}, h("b", {}, v), h("span", { class: "step-facts" }, `${nos.length + 1}단계`)), toggle, list);
  };
  return [h("h2", {}, h("span", { class: "pill is-fss" }, h("b", {}, "FSS")), " 단계별 프롬프트"),
    h("p", { class: "fss-lead" }, "FSS는 위 구체 프롬프트로 결과물을 만든 뒤, 같은 대화에서 아래 문구를 한 단계에 하나씩 차례로 보냅니다. 단계마다 그 묶음의 하위 스킬을 하나씩 부릅니다. ‘단계 프롬프트’ 방식은 스킬 없이 같은 문구만 보냅니다."),
    h("div", { class: "fss-packs" }, packs.map(pack))];
}

/** A run's evaluation: overall score, each criterion with its score and the reason the evaluation model gave. */
export function evalBlock(r) {
  const rub = rubricFor(r.prompt);
  if (!rub || r.status !== "ok") return null;
  const sc = scoresOf(r);
  if (!sc) return h("div", { class: "ev-box wait" }, h("h3", {}, "평가"), h("p", { class: "fine" }, r.eval?.stale ? "페이지, 기준이나 평가 지시문이 바뀌어 다시 평가를 기다립니다." : "아직 평가하지 않았습니다. npm run judge로 채점합니다."));
  const e = r.eval;
  const j = e.judge;
  return h("div", { class: "ev-box" },
    h("h3", {}, `평가 · ${rub.label}`),
    h("p", { class: "ev-total" }, h("b", {}, sc.score.toFixed(1)), " / 100", e.anchor ? h("span", { class: "pill is-anchor", title: "점수를 사람이 확인해 고정한 기준 예시입니다. 다른 결과를 채점할 때 눈금으로 씁니다." }, "기준 예시") : null),
    e.summary ? h("p", { class: "ev-sum" }, e.summary) : null,
    h("ul", { class: "ev-crit" }, rub.criteria.map((c) => h("li", { class: c.id === rub.key ? "key" : null },
      h("div", { class: "ev-crit-head" }, h("span", {}, c.label), h("span", { class: "w" }, `${c.weight}%`), h("b", {}, String(sc.crit[c.id]))),
      h("p", {}, c.auto ? autoNote(r.checks, c) : e.scores[c.id]?.note ?? "")))),
    h("p", { class: "fine" }, e.anchor ? "기준 예시는 평가 모델이 채점하지 않습니다." : `평가 모델 ${j?.modelId ?? "?"} · effort ${j?.effort ?? "?"}${e.samples?.length > 1 ? ` · ${e.samples.length}번 채점한 기준별 중앙값 (종합 ${e.samples.map((x) => runScores(rub, x, r.checks)?.score ?? "?").join(" · ")})` : ""} · 사고 토큰 ${j?.thinkingTokens ?? "?"}${e.at ? ` · ${new Date(e.at).toLocaleDateString("ko-KR")}` : ""}`));
}
/** What stepping through a slide deck found (scripts/check.mjs). */
function deckLine(d) {
  if (d.error) return `슬라이드 자동 넘김 실패: ${d.error}`;
  const keys = { ArrowRight: "→", ArrowDown: "↓", PageDown: "PageDown", Space: "스페이스" };
  const staggered = d.perSlide?.filter((s) => s.entry?.starts >= 5).length ?? 0;
  return [
    `1280×720에서 ${d.key ? `${keys[d.key] ?? d.key} 키로` : "어떤 키로도 넘어가지 않아"} 장 ${d.slides}개 · 단계 ${d.steps}개`,
    staggered ? `들어설 때 차례로 나타나는 장 ${staggered}개` : null,
    `장 번호 ${d.counter.shown}/${d.slides}장`,
    `발표자 노트 ${d.notes.dom + d.notes.script}개`,
    d.closing ? "마지막 장이 인사 장" : null,
  ].filter(Boolean).join(" · ");
}
/** What was measured on a game or an animation scene (scripts/stage-check.mjs). */
function stageLine(s) {
  return [
    s.fps == null ? "fps를 재지 못함" : `평균 ${s.fps}fps · 가장 느린 1초 ${s.slowest}fps`,
    `콘솔 오류 ${s.errorCount}건`,
    s.blank ? `빈 화면 ${s.blank}/${s.frames.length}장` : "빈 화면 없음",
    s.autoplay == null ? null : s.autoplay ? "클릭 없이 재생됨" : "저절로 재생되지 않음",
    s.loop == null ? null : s.loop ? "20초 뒤 처음으로 돌아감" : "20초 뒤 처음으로 돌아가지 않음",
  ].filter(Boolean).join(" · ");
}
function autoNote(c, crit) {
  if (!c) return "자동 검사 결과가 없습니다.";
  const parts = [];
  if (c.overflowX > 4) parts.push(`페이지 가로 넘침 ${c.overflowX}px`);
  if (c.clipped) parts.push(`잘린 글자 ${c.clipped}곳`);
  if (c.scrollX) parts.push(`옆으로 스크롤해야 보이는 글자 ${c.scrollX}곳`);
  const errs = (c.jsErrors?.length ?? 0) + (c.clicks?.errorCount ?? 0) + (c.deck?.errorCount ?? 0);
  if (errs) parts.push(`JS 오류 ${errs}건`);
  if (crit.phone && c.phone && (c.phone.overflowX > 4 || c.phone.offscreen)) parts.push(`390px에서 넘침 ${c.phone.overflowX}px · 화면 밖 글자 ${c.phone.offscreen}개`);
  return parts.length ? `자동 검사: ${parts.join(" · ")}` : "자동 검사: 잘림, 넘침, JS 오류 없음";
}

export function miniMarkdown(src) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return src.split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^\s*[-*] /.test(l))) return "<ul>" + lines.map((l) => `<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`).join("") + "</ul>";
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}
