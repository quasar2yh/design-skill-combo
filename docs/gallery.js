// Data, state and views of the gallery. index.html builds the shell (sidebar, filters, tray) and mounts the views from here.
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
export const CATEGORIES = [
  { id: "uxui", label: "UX/UI 설계", prompts: ["wireframe", "prototype", "landing"] },
  { id: "blueprint", label: "설계도", prompts: ["diagram", "repo-diagram", "mermaid-redraw"] },
  { id: "explain", label: "설명·데이터", prompts: ["explainer", "data-chart"] },
];
export const PROMPT_NAMES = {
  wireframe: "와이어프레임", prototype: "프로토타입", landing: "랜딩 페이지",
  diagram: "아키텍처", "repo-diagram": "코드 구조", "mermaid-redraw": "Mermaid",
  explainer: "규칙 설명", "data-chart": "데이터 차트",
};
export const VIEWS = [
  { id: "gallery", label: "갤러리" },
  { id: "compare", label: "나란히 비교" },
  { id: "table", label: "지표 표" },
  { id: "blind", label: "블라인드 평가" },
];
const DIMS = [
  { key: "variant", label: "스킬 구성" },
  { key: "model", label: "모델" },
  { key: "effort", label: "effort" },
];
export const PRESETS = {
  all: { label: "전체", f: {} },
  skills: { label: "스킬 비교", hint: "Opus · high", f: { model: ["opus"], effort: ["high"] } },
  models: { label: "모델 비교", hint: "스킬 없음 · high", f: { variant: ["baseline"], effort: ["high"] } },
  effort: { label: "effort 비교", hint: "Opus · 스킬 없음", f: { variant: ["baseline"], model: ["opus"] } },
};
export const MAX_SEL = 4;

// ---------- data ----------
export let DATA = null;
export let RUNS = [];
let ROOT = "";
let renderFn = () => {};
export const S = { prompt: null, view: "gallery", f: { variant: new Set(), model: new Set(), effort: new Set() }, sel: [], cmpMode: "live", focus: null };

export function onRender(fn) { renderFn = fn; }
export function render() { writeHash(); renderFn(); }

export async function load(root = "") {
  ROOT = root;
  DATA = await fetch(root + "results/index.json").then((r) => r.json());
  RUNS = DATA.runs;
  readHash();
  if (!DATA.prompts.some((p) => p.id === S.prompt)) S.prompt = categories()[0]?.prompts[0]?.id ?? DATA.prompts[0]?.id;
  if (!VIEWS.some((v) => v.id === S.view)) S.view = "gallery";
  return DATA;
}

export const promptName = (id) => PROMPT_NAMES[id] || id;
export const promptOf = (id = S.prompt) => DATA.prompts.find((p) => p.id === id);
export const categoryOf = (id = S.prompt) => categories().find((c) => c.prompts.some((p) => p.id === id));
export function categories() {
  const known = new Set(CATEGORIES.flatMap((c) => c.prompts));
  const has = (id) => DATA.prompts.some((p) => p.id === id);
  const item = (id) => ({ id, name: promptName(id), count: RUNS.filter((r) => r.prompt === id).length });
  const out = CATEGORIES.map((c) => ({ ...c, prompts: c.prompts.filter(has).map(item) })).filter((c) => c.prompts.length);
  const rest = DATA.prompts.map((p) => p.id).filter((id) => !known.has(id));
  if (rest.length) out.push({ id: "other", label: "기타", prompts: rest.map(item) });
  return out;
}

// ---------- formatting ----------
const MODEL_NAMES = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", fable: "Fable" };
export const modelName = (r) => { const m = /claude-(\w+)-(\d+)-(\d+)/.exec(r.modelId || ""); return m ? `${MODEL_NAMES[m[1]] || m[1]} ${m[2]}.${m[3]}` : r.model; };
export const variantLabel = (v) => DATA.variants[v]?.label || v;
export const runLabel = (r) => variantLabel(r.variant) + (r.rep > 1 ? ` #${r.rep}` : "");
export const fmtTime = (ms) => ms == null ? "–" : ms < 60000 ? `${Math.round(ms / 1000)}초` : `${(ms / 60000).toFixed(1)}분`;
export const fmtCost = (c) => c == null ? "–" : `$${c.toFixed(c < 0.1 ? 3 : 2)}`;
export const fmtK = (n) => n == null ? "–" : n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n);
export const statusLabel = (r) => r.status === "ok" ? "성공" : r.status === "limit" || r.rateLimited ? "사용 한도" : r.status === "timeout" ? "시간 초과" : "실패";
// Same as AUX_HTML in scripts/lib.mjs: pages a skill writes for its own checks or copies from its kit.
const AUX_HTML = /(visual-check|preview|review-\d|[./-]check\.html|snapshot|\/gate\/|(^|\/)(\.|dot-)taste-skill\/|(^|\/)assets\/.+\.html?$)/i;
export const htmlFiles = (r) => (r.files || []).filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path) && (f.path === r.primary || !AUX_HTML.test(f.path)));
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

export function checkTag(r, cls = "tag") {
  const c = r.checks;
  if (!c) return null;
  const all = c.passed === c.total;
  const miss = c.items.filter((i) => !i.ok).map((i) => i.label).join(", ");
  return h("span", { class: `${cls} ${all ? "is-pass" : "is-miss"}`, title: all ? "프롬프트 요구 항목이 모두 결과물에 있음" : "빠진 항목: " + miss }, `요구 ${c.passed}/${c.total}`);
}
export function skillTags(r, cls = "tag") {
  const out = [];
  if (r.runner === "codex") {
    if (r.codexInvoke) out.push(h("span", { class: `${cls} is-skill`, title: "프롬프트에서 지정한 스킬 또는 명령" }, r.codexInvoke));
    for (const name of r.skillReads ?? []) {
      out.push(h("span", { class: `${cls} is-skill`, title: "실행 로그에서 확인한 SKILL.md 읽기" }, `읽기 · ${name}`));
    }
    if (!out.length) out.push(h("span", { class: `${cls} is-none` }, r.variant === "auto" ? "읽기 기록 없음" : "스킬 없음"));
    return out;
  }
  if (r.invoke) out.push(h("span", { class: `${cls} is-skill`, title: "슬래시 명령으로 강제 호출" }, "/" + r.invoke.split(":").pop()));
  for (const s of new Set(r.skillCalls || [])) if (!r.invoke || !s.endsWith(r.invoke.split(":").pop())) out.push(h("span", { class: `${cls} is-skill`, title: "모델이 스스로 호출" }, "→ " + s.split(":").pop()));
  if (!out.length) out.push(h("span", { class: `${cls} is-none` }, r.variant === "auto" ? "스킬 안 부름" : "스킬 없음"));
  return out;
}

// ---------- state <-> URL ----------
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get("p")) S.prompt = p.get("p");
  if (p.get("view")) S.view = p.get("view");
  if (p.get("sel")) S.sel = p.get("sel").split(",").filter(Boolean);
  if (p.get("focus")) S.focus = p.get("focus");
  for (const d of DIMS) if (p.get(d.key)) S.f[d.key] = new Set(p.get(d.key).split(","));
}
function writeHash() {
  const p = new URLSearchParams({ p: S.prompt, view: S.view });
  if (S.sel.length) p.set("sel", S.sel.join(","));
  if (S.focus) p.set("focus", S.focus);
  for (const d of DIMS) if (S.f[d.key].size) p.set(d.key, [...S.f[d.key]].join(","));
  history.replaceState(null, "", "#" + p);
}
// The page writes its own state with replaceState, which fires no event. A hash typed into the address bar or a
// gallery link opened in the same tab does fire hashchange: show what it names.
addEventListener("hashchange", () => {
  if (!DATA) return;
  const before = S.prompt;
  S.view = "gallery"; S.sel = []; S.focus = null;
  for (const d of DIMS) S.f[d.key] = new Set();
  readHash();
  if (!DATA.prompts.some((p) => p.id === S.prompt)) S.prompt = before;
  if (!VIEWS.some((v) => v.id === S.view)) S.view = "gallery";
  if (S.prompt !== before) pair = null;
  render();
});

// ---------- navigation ----------
export function setPrompt(id) {
  if (id === S.prompt) return;
  S.prompt = id; S.sel = []; S.focus = null; pair = null;
  for (const d of DIMS) S.f[d.key] = new Set();
  render();
}
export function setView(v) { S.view = v; render(); }

// ---------- filters ----------
// An empty set means "every value". The UI always shows each value as on or off, so "all" never looks like "none".
export const promptRuns = () => RUNS.filter((r) => r.prompt === S.prompt);
const order = (key) => key === "variant" ? Object.keys(DATA.variants) : key === "model" ? Object.keys(DATA.models) : DATA.efforts;
const valueName = (key, v) => key === "variant" ? variantLabel(v) : key === "model" ? modelName({ modelId: DATA.models[v], model: v }) : v;
const valuesOf = (key) => order(key).filter((v) => promptRuns().some((r) => r[key] === v));
export const isOn = (key, v) => !S.f[key].size || S.f[key].has(v);
export const visibleRuns = () => promptRuns().filter((r) => DIMS.every((d) => isOn(d.key, r[d.key])));
export function sortRuns(rs) {
  const vo = order("variant"), mo = order("model"), eo = order("effort");
  return rs.slice().sort((a, b) => vo.indexOf(a.variant) - vo.indexOf(b.variant) || mo.indexOf(a.model) - mo.indexOf(b.model) || eo.indexOf(a.effort) - eo.indexOf(b.effort) || (a.rep || 1) - (b.rep || 1));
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
const presetFilters = (name) => Object.fromEntries(DIMS.map((d) => {
  const want = (PRESETS[name].f[d.key] || []).filter((v) => valuesOf(d.key).includes(v));
  return [d.key, want.length === valuesOf(d.key).length ? [] : want];
}));
// The preset whose filters equal the current ones, or null ("직접 고름").
export function activePreset() {
  for (const name of Object.keys(PRESETS)) {
    const f = presetFilters(name);
    if (DIMS.every((d) => f[d.key].length === S.f[d.key].size && f[d.key].every((v) => S.f[d.key].has(v)))) return name;
  }
  return null;
}
// Presets that change something on this prompt (a preset that equals "전체" here is left out).
export function usefulPresets() {
  return Object.keys(PRESETS).filter((name) => {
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
export function scaledFrame(src, width = 1440) {
  const wrap = h("div", { class: "frame-wrap" });
  const frame = h("iframe", { src, loading: "lazy", width, title: "결과 페이지" });
  wrap.append(frame);
  const fit = () => {
    const vp = wrap.parentElement; if (!vp) return;
    const s = vp.clientWidth / width;
    frame.style.transform = `scale(${s})`;
    frame.style.height = `${vp.clientHeight / s}px`;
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
      h("span", {}, fmtTime(r.durationMs ?? r.wallMs)), h("span", {}, fmtCost(r.costUsd)), checkTag(r, "pill"), skillTags(r, "pill")),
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
    h("label", { class: "check" }, h("input", { type: "checkbox", checked: syncOn, onchange: (e) => { syncOn = e.target.checked; } }), " 스크롤 맞추기"));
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

// ---------- table ----------
let tableSort = { key: "variant", dir: 1 };
export function renderTable(v) {
  const rs = visibleRuns();
  const total = (r) => Object.values(r.toolCounts || {}).reduce((a, b) => a + b, 0);
  const cols = [
    { k: "variant", t: "스킬 구성", get: (r) => order("variant").indexOf(r.variant), show: runLabel },
    { k: "model", t: "모델", get: (r) => order("model").indexOf(r.model), show: modelName },
    { k: "effort", t: "effort", get: (r) => order("effort").indexOf(r.effort), show: (r) => r.effort },
    { k: "skills", t: "사용한 스킬", get: (r) => (r.codexInvoke || r.invoke || "") + (r.skillReads || r.skillCalls || []).join(), show: (r) => h("div", { class: "pills" }, skillTags(r, "pill")) },
    { k: "time", t: "시간", num: true, get: (r) => r.durationMs ?? r.wallMs, show: (r) => fmtTime(r.durationMs ?? r.wallMs) },
    { k: "cost", t: "비용", num: true, get: (r) => r.costUsd, show: (r) => fmtCost(r.costUsd) },
    { k: "turns", t: "턴", num: true, get: (r) => r.numTurns, show: (r) => r.numTurns ?? "–" },
    { k: "out", t: "출력 토큰", num: true, get: (r) => r.usage?.output, show: (r) => fmtK(r.usage?.output) },
    { k: "tools", t: "도구 호출", num: true, get: total, show: total },
    { k: "checks", t: "요구 항목", get: (r) => r.checks ? r.checks.passed / r.checks.total : null, show: (r) => checkTag(r, "pill") || "–" },
  ];
  const col = cols.find((c) => c.k === tableSort.key) || cols[0];
  const sorted = rs.slice().sort((a, b) => { const x = col.get(a), y = col.get(b); return (x == null) - (y == null) || (x > y ? 1 : x < y ? -1 : 0) * tableSort.dir; });
  const max = Object.fromEntries(cols.filter((c) => c.num).map((c) => [c.k, Math.max(0, ...rs.map((r) => c.get(r) || 0)) || 1]));
  v.append(h("div", { class: "table-wrap" }, h("table", { class: "data" },
    h("thead", {}, h("tr", {}, cols.map((c) => h("th", { scope: "col", "aria-sort": tableSort.key === c.k ? (tableSort.dir > 0 ? "ascending" : "descending") : null },
      h("button", { onclick: () => { tableSort = { key: c.k, dir: tableSort.key === c.k ? -tableSort.dir : c.num ? -1 : 1 }; render(); } }, c.t, tableSort.key === c.k ? (tableSort.dir > 0 ? " ▲" : " ▼") : ""))), h("th", { scope: "col" }, h("span", { class: "sr" }, "동작")))),
    h("tbody", {}, sorted.map((r) => h("tr", { class: isSel(r.id) ? "is-sel" : null }, cols.map((c) => c.num
      ? h("td", { class: "num" }, h("span", { class: "bar", style: `width:${(100 * (c.get(r) || 0)) / max[c.k]}%` }), h("span", { class: "v" }, c.show(r)))
      : h("td", {}, c.show(r))),
      h("td", { class: "row-actions" },
        h("button", { class: "btn btn-sm", onclick: () => openDetail(r.id) }, "자세히"),
        h("button", { class: "btn btn-sm" + (isSel(r.id) ? " is-on" : ""), "aria-pressed": isSel(r.id), onclick: () => toggleSel(r.id) }, isSel(r.id) ? "✓ 담김" : "비교 담기"))))))));
  v.append(h("p", { class: "fine" }, "비용은 토큰 사용량을 API 단가로 환산한 참고값입니다. 시간은 Claude Code가 보고한 실행 시간이고, GPT 실행은 벽시계 시간입니다."));
}

// ---------- blind ----------
const VOTE_KEY = "dsb-votes-v1";
const votes = () => JSON.parse(localStorage.getItem(VOTE_KEY) || "[]");
let pair = null, revealed = false;
function pickPair() {
  const pool = visibleRuns().filter((r) => r.status === "ok" && htmlFiles(r).length);
  if (pool.length < 2) return null;
  const seen = {};
  for (const x of votes()) { seen[x.a] = (seen[x.a] || 0) + 1; seen[x.b] = (seen[x.b] || 0) + 1; }
  const w = pool.map((r) => 1 / (1 + (seen[r.id] || 0)));
  const draw = (excl) => { let t = Math.random() * w.reduce((a, b, i) => a + (pool[i].id === excl ? 0 : b), 0); for (let i = 0; i < pool.length; i++) { if (pool[i].id === excl) continue; t -= w[i]; if (t <= 0) return pool[i]; } return pool.find((r) => r.id !== excl); };
  const a = draw(null);
  return [a, draw(a.id)];
}
function vote(winner) {
  if (!pair) return;
  if (winner) { const all = votes(); all.push({ prompt: S.prompt, a: pair[0].id, b: pair[1].id, winner, t: Date.now() }); localStorage.setItem(VOTE_KEY, JSON.stringify(all)); }
  revealed = true; render();
  setTimeout(() => { pair = pickPair(); revealed = false; render(); }, winner ? 1600 : 0);
}
export function renderBlind(v) {
  if (!pair || pair[0].prompt !== S.prompt) pair = pickPair();
  const mine = votes().filter((x) => x.prompt === S.prompt);
  v.append(h("div", { class: "cmp-head" }, compareToolbar(),
    h("span", { class: "fine" }, "더 나은 쪽을 고르면 정체가 공개됩니다. 키보드 ← A · → B · ↓ 비슷함 · space 건너뛰기"),
    h("span", { class: "fine push" }, `이 프롬프트에서 ${mine.length}번 투표함`)));
  if (!pair) { v.append(h("div", { class: "empty" }, "필터 조건에 맞는 성공한 결과가 2개 이상 필요합니다.")); return; }
  const label = (r, side) => revealed ? `${side} · ${runTitle(r)}` : side;
  const grid = h("div", { class: "cmp blind" }, pair.map((r, i) => compareColumn(r, { title: label(r, i ? "B" : "A"), hideMeta: !revealed })));
  v.append(grid, h("div", { class: "vote" },
    h("button", { class: "btn btn-primary", onclick: () => vote("a") }, "← A가 낫다"),
    h("button", { class: "btn", onclick: () => vote("tie") }, "비슷함"),
    h("button", { class: "btn btn-primary", onclick: () => vote("b") }, "B가 낫다 →"),
    h("button", { class: "btn btn-ghost", onclick: () => vote(null) }, "건너뛰기")));
  syncScroll(grid, () => syncOn);
  v.append(voteBoard(mine));
}
function leaderboard() {
  const by = {};
  for (const v of votes().filter((v) => v.prompt === S.prompt)) {
    for (const [id, side] of [[v.a, "a"], [v.b, "b"]]) {
      const s = (by[id] ||= { n: 0, w: 0, t: 0 });
      s.n++; if (v.winner === "tie") s.t++; else if (v.winner === side) s.w++;
    }
  }
  return Object.entries(by).map(([id, s]) => ({ r: RUNS.find((r) => r.id === id), ...s, score: (s.w + s.t / 2) / s.n })).filter((x) => x.r).sort((a, b) => b.score - a.score || b.n - a.n);
}
function voteBoard(mine) {
  const lb = leaderboard();
  const board = h("section", { class: "board", "aria-label": "내 투표 순위" }, h("h3", {}, "내 투표 순위 (이 브라우저에만 저장)"));
  if (!lb.length) { board.append(h("p", { class: "fine" }, "아직 투표가 없습니다.")); return board; }
  board.append(h("div", { class: "table-wrap" }, h("table", { class: "data" },
    h("thead", {}, h("tr", {}, ["순위", "스킬 구성", "모델", "effort", "비교 수", "승", "무", "승률"].map((t) => h("th", { scope: "col" }, t)))),
    h("tbody", {}, lb.map((x, i) => h("tr", {}, h("td", {}, i + 1), h("td", {}, runLabel(x.r)), h("td", {}, modelName(x.r)), h("td", {}, x.r.effort),
      h("td", { class: "num" }, x.n), h("td", { class: "num" }, x.w), h("td", { class: "num" }, x.t), h("td", { class: "num" }, Math.round(x.score * 100) + "%")))))));
  const payload = JSON.stringify({ prompt: S.prompt, votes: mine.map(({ a, b, winner }) => ({ a, b, winner })) });
  const copied = h("span", { class: "fine", role: "status" });
  const fence = "`".repeat(3);
  const body = `블라인드 평가 결과입니다.\n\n${fence}json\n${payload.slice(0, 6000)}\n${fence}`;
  board.append(h("div", { class: "row-actions board-actions" },
    DATA.repoUrl ? h("a", { class: "btn btn-primary", target: "_blank", rel: "noopener", href: `${DATA.repoUrl}/issues/new?${new URLSearchParams({ title: `[votes] ${S.prompt} · ${mine.length}표`, labels: "votes", body })}` }, "GitHub 이슈로 투표 공유") : null,
    h("button", { class: "btn", onclick: () => navigator.clipboard.writeText(payload).then(() => { copied.textContent = "복사했습니다"; }) }, "투표 JSON 복사"),
    h("button", { class: "btn btn-ghost", onclick: () => { if (confirm("이 프롬프트의 투표를 모두 지울까요?")) { localStorage.setItem(VOTE_KEY, JSON.stringify(votes().filter((x) => x.prompt !== S.prompt))); render(); } } }, "투표 초기화"),
    copied));
  return board;
}
document.addEventListener("keydown", (e) => {
  if (S.view !== "blind" || document.querySelector("dialog[open]") || e.target.closest?.("input,select,textarea")) return;
  const map = { ArrowLeft: "a", ArrowRight: "b", ArrowDown: "tie", " ": null };
  if (e.key in map) { e.preventDefault(); vote(map[e.key]); }
});

// ---------- detail dialog ----------
export function openDetail(id) {
  const r = RUNS.find((x) => x.id === id);
  let dlg = $("#detail");
  if (!dlg) { dlg = h("dialog", { id: "detail", class: "detail", "aria-label": "결과 자세히" }); document.body.append(dlg); dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); }
  const files = htmlFiles(r);
  let file = r.primary || files[0]?.path;
  const frame = h("iframe", { src: pageUrl(r, file) || "about:blank", title: "결과물" });
  const tabs = h("div", { class: "detail-tabs" });
  const drawTabs = () => tabs.replaceChildren(
    ...files.map((f) => h("button", { "aria-pressed": f.path === file, onclick: () => { file = f.path; frame.src = pageUrl(r, file); drawTabs(); } }, f.original)),
    h("span", { class: "push" }),
    file ? h("a", { class: "btn btn-sm", href: pageUrl(r, file), target: "_blank", rel: "noopener" }, "새 탭에서 열기") : null,
    h("button", { class: "btn btn-sm" + (isSel(r.id) ? " is-on" : ""), "aria-pressed": isSel(r.id), onclick: () => { toggleSel(r.id); drawTabs(); } }, isSel(r.id) ? "✓ 비교에 담김" : "비교 담기"),
    h("button", { class: "btn btn-sm", onclick: () => dlg.close() }, "닫기"));
  drawTabs();
  const resp = h("div", { class: "pre" }, "불러오는 중…");
  const cmd = h("div", { class: "pre" }, "불러오는 중…");
  const tools = Object.entries(r.toolCounts || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}`).join(", ") || "–";
  const side = h("div", { class: "detail-side" },
    h("p", { class: "eyebrow" }, `${categoryOf(r.prompt)?.label ?? ""} › ${promptName(r.prompt)}`),
    h("h2", {}, runLabel(r)),
    h("p", { class: "fine" }, runMeta(r)),
    h("div", { class: "pills" }, skillTags(r, "pill"), checkTag(r, "pill")),
    h("dl", { class: "kv" },
      h("dt", {}, "시간"), h("dd", {}, fmtTime(r.durationMs ?? r.wallMs)),
      h("dt", {}, "비용"), h("dd", {}, r.costUsd == null ? "–" : fmtCost(r.costUsd) + " (API 환산)"),
      h("dt", {}, "턴"), h("dd", {}, r.numTurns ?? "–"),
      h("dt", {}, "토큰"), h("dd", {}, `입력 ${fmtK(r.usage?.input)} · 출력 ${fmtK(r.usage?.output)} · 캐시 읽기 ${fmtK(r.usage?.cacheRead)} · 캐시 쓰기 ${fmtK(r.usage?.cacheWrite)}`),
      h("dt", {}, "도구 호출"), h("dd", {}, tools),
      h("dt", {}, r.runner === "codex" ? "Codex CLI" : "Claude Code"), h("dd", {}, r.codexVersion ?? r.claudeVersion)),
    r.checks ? h("h3", {}, `요구 항목 ${r.checks.passed}/${r.checks.total}`) : null,
    r.checks ? h("ul", { class: "checks" }, r.checks.items.map((i) => h("li", { class: i.ok ? "ok" : "no" }, h("span", { "aria-hidden": "true" }, i.ok ? "✓" : "✗"), " ", i.label))) : null,
    h("h3", {}, "모델의 마지막 응답"), resp,
    h("h3", {}, "실행 명령"), cmd,
    h("p", { class: "fine" }, h("a", { href: runUrl(r, "transcript.jsonl"), target: "_blank", rel: "noopener" }, "트랜스크립트"), " · ", h("a", { href: runUrl(r, "meta.json"), target: "_blank", rel: "noopener" }, "meta.json"), " · ", h("a", { href: runUrl(r, "command.txt"), target: "_blank", rel: "noopener" }, "실행 명령")));
  dlg.replaceChildren(h("div", { class: "detail-grid" }, h("div", { class: "detail-main" }, tabs, frame), side));
  dlg.showModal();
  fetch(runUrl(r, "response.md")).then((x) => x.ok ? x.text() : "(응답 없음)").then((t) => { resp.textContent = t || "(빈 응답)"; }).catch(() => { resp.textContent = "(불러오지 못함)"; });
  fetch(runUrl(r, "command.txt")).then((x) => x.ok ? x.text() : "–").then((t) => { cmd.textContent = t; }).catch(() => { cmd.textContent = "–"; });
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
