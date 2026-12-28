// The 평가 view. A prompt's runs (or a category's settings, averaged over its prompts) ranked by the rubric under four
// lenses: 종합, 최고 결과, 토큰 효율 and the category's key criterion. A winner card for the chosen lens, the ranking
// table with score or metric columns, and in the token-efficiency lens a quality–token scatter.
import {
  RUNS, S, h, render, setView, runLabel, modelName, variantLabel, promptName, thumbUrl, pageUrl, fmtK, fmtCost, fmtTime,
  visibleRuns, rubricFor, scoresOf, openDetail, tourRecord, toggleSel, isSel, DATA,
} from "./gallery.js";
import { keyCriterion, modeName } from "./eval.js";
import { crowd, likeCount } from "./votes.js";

// ---------- items: a run, or a setting averaged over a category ----------
// Skills with one command per prompt count as one skill in a category.
const FAMILY = { "diagram-design-import-mermaid": "diagram-design", "effective-html-diagram": "effective-html", "effective-html-wireframe": "effective-html", "effective-html-prototype": "effective-html" };
const familyOf = (v) => FAMILY[v] || v;
const FAMILY_LABEL = { baseline: "모델만 (스킬 없음)", auto: "auto (모델이 스킬 선택)", "effective-html": "effective-html", "diagram-design": "diagram-design" };
const groupOf = (v) => (v === "baseline" ? "baseline" : v.startsWith("auto") ? "auto" : "skill");
const GROUPS = { baseline: "모델만", skill: "스킬 지정", auto: "auto" };
const modelGroup = (m) => (["opus", "sonnet", "haiku"].includes(m) ? m : "other");
const MODEL_GROUPS = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku", other: "GPT·기타" };
const toolTotal = (r) => Object.values(r.toolCounts || {}).reduce((a, b) => a + b, 0);
const ok = (r) => r.status === "ok" && r.primary;

function runItem(r, sc) {
  return {
    id: r.id, run: r, prompt: r.prompt, label: runLabel(r), sub: `${modelName(r)} · ${r.effort}`,
    group: groupOf(r.variant), modelGroup: modelGroup(r.model), thumb: thumbUrl(r), crit: sc.crit, score: sc.score, anchor: Boolean(r.eval?.anchor),
    m: { tokens: r.usage?.output ?? null, cost: r.costUsd ?? null, time: r.durationMs ?? r.wallMs ?? null, turns: r.numTurns ?? null, tools: toolTotal(r), req: r.checks?.total ? r.checks.passed / r.checks.total : null },
  };
}
/** The runs shown by the filters: scored ones to rank, the rest waiting for an evaluation. */
function promptItems() {
  const items = [], waiting = [];
  for (const r of visibleRuns().filter(ok)) { const sc = scoresOf(r); if (sc) items.push(runItem(r, sc)); else waiting.push(r); }
  return { items, waiting };
}
const mean = (xs) => { const v = xs.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
/** Every scored run of the category grouped by skill, model and effort. Repeats average within a prompt first. */
function categoryItems(rub) {
  const present = rub.prompts.filter((p) => RUNS.some((r) => r.prompt === p));
  const by = new Map(), waiting = [];
  for (const r of RUNS.filter((x) => rub.prompts.includes(x.prompt) && ok(x))) {
    const sc = scoresOf(r);
    if (!sc) { waiting.push(r); continue; }
    const k = [familyOf(r.variant), r.model, r.effort, modeName(r)].filter(Boolean).join("|");
    if (!by.has(k)) by.set(k, { k, family: familyOf(r.variant), model: r.model, effort: r.effort, mode: modeName(r), its: [] });
    by.get(k).its.push(runItem(r, sc));
  }
  const items = [...by.values()].map((g) => {
    const prompts = present.filter((p) => g.its.some((i) => i.prompt === p));
    const per = prompts.map((p) => g.its.filter((i) => i.prompt === p));
    const avg = (f) => mean(per.map((xs) => mean(xs.map(f))));
    const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
    const best = g.its.slice().sort((a, b) => b.score - a.score)[0];
    return {
      id: g.k, run: best.run, label: [FAMILY_LABEL[g.family] || variantLabel(g.family), g.mode].filter(Boolean).join(" · "), sub: `${modelName(best.run)} · ${g.effort}`,
      group: groupOf(g.family), modelGroup: modelGroup(g.model), thumb: best.thumb,
      crit: Object.fromEntries(rub.criteria.map((c) => [c.id, round1(avg((i) => i.crit[c.id]))])), score: round1(avg((i) => i.score)),
      m: Object.fromEntries(["tokens", "cost", "time", "turns", "tools", "req"].map((k) => [k, avg((i) => i.m[k])])),
      coverage: prompts.length, of: present.length, prompts, n: g.its.length, anchor: false,
    };
  });
  return { items, waiting };
}

// ---------- lenses and ranking ----------
const qualityShare = () => DATA.evaluation?.qualityLine ?? 0.85;
function lenses(rub) {
  const key = keyCriterion(rub);
  return [
    { id: "overall", label: "종합", desc: "모든 기준을 가중치대로 더한 100점 만점 점수로 줄 세웁니다." },
    { id: "best", label: "최고 결과", desc: "종합 점수가 가장 높은 결과입니다. 점수가 같으면 출력 토큰이 적은 쪽이 앞섭니다." },
    { id: "efficient", label: "토큰 효율", desc: `종합 점수가 1위 점수의 ${Math.round(qualityShare() * 100)}%(품질선) 이상인 결과 가운데 출력 토큰이 가장 적은 결과입니다.` },
    { id: "key", label: rub.keyLens, desc: `이 카테고리에서 가장 무겁게 보는 ‘${key.label}’ 점수가 가장 높은 결과입니다. 같으면 종합 점수로 가립니다.` },
  ];
}
const partial = (it) => it.coverage != null && it.coverage < it.of;
const tok = (x) => x.m.tokens ?? Infinity;
function qualityLine(items) {
  const full = items.filter((x) => !partial(x));
  return Math.max(0, ...(full.length ? full : items).map((x) => x.score)) * qualityShare();
}
function rank(items, lens, rub) {
  const line = qualityLine(items);
  const by = {
    overall: (a, b) => b.score - a.score || tok(a) - tok(b),
    best: (a, b) => b.score - a.score || tok(a) - tok(b),
    key: (a, b) => b.crit[rub.key] - a.crit[rub.key] || b.score - a.score || tok(a) - tok(b),
    efficient: (a, b) => (b.score >= line) - (a.score >= line) || (a.score >= line ? tok(a) - tok(b) : b.score - a.score),
  }[lens];
  // In a category only settings that ran on every prompt compete; the rest sort below them.
  const sorted = [...items.filter((x) => !partial(x)).sort(by), ...items.filter(partial).sort(by)];
  let n = 0;
  return sorted.map((it) => {
    const eligible = !partial(it) && (lens !== "efficient" || it.score >= line);
    return { ...it, rank: eligible ? ++n : null, partial: partial(it), eligible };
  });
}
const winners = (items, rub) => Object.fromEntries(["best", "efficient", "key"].map((l) => [l, rank(items, l, rub).find((x) => x.eligible) ?? null]));
/** Results no other result beats on both fewer tokens and a higher score. */
function frontier(items) {
  const xs = items.filter((x) => x.m.tokens != null).sort((a, b) => a.m.tokens - b.m.tokens || b.score - a.score);
  const out = [];
  let best = -Infinity;
  for (const x of xs) if (x.score > best) { out.push(x); best = x.score; }
  return out;
}

// ---------- small parts ----------
const scoreBg = (s) => `color-mix(in oklab, var(--accent) ${Math.round(((s - 1) / 4) * 100)}%, #f4f6f2)`;
const fmt1 = (s) => (Number.isInteger(s) ? String(s) : s.toFixed(1));
const scoreCell = (s) => (s == null ? h("span", { class: "sc" }, "–") : h("span", { class: "sc" + (s >= 3.8 ? " dark" : ""), style: `background:${scoreBg(s)}` }, fmt1(s)));
const scoreBar = (v, max = 100) => h("span", { class: "sbar", "aria-hidden": "true" }, h("i", { style: `width:${(100 * v) / max}%` }));
const tokText = (x) => fmtK(x == null ? null : Math.round(x));
const coverageText = (it) => (it.coverage != null ? `${it.coverage}/${it.of} 프롬프트 · ${it.n}회 평균` : null);
const crown = () => h("span", { class: "my-crown", title: "이 브라우저의 토너먼트에서 고른 우승작" }, "♛ 내 우승작");

function rubricStrip(rub) {
  return h("details", { class: "rubric" },
    h("summary", {}, h("b", {}, `${rub.label} 평가 기준`),
      h("span", { class: "rubric-mini" }, rub.criteria.map((c) => h("span", { class: "rm" + (c.id === rub.key ? " key" : "") }, `${c.label} ${c.weight}`))),
      h("span", { class: "more" }, "기준 자세히")),
    h("ol", { class: "rubric-list" }, rub.criteria.map((c) => h("li", { class: c.id === rub.key ? "key" : null },
      h("div", { class: "rl-head" }, h("b", {}, c.label), c.id === rub.key ? h("span", { class: "keytag" }, "핵심 기준") : null, h("span", { class: "w" }, `${c.weight}%`)),
      h("p", { class: "how" }, c.auto ? "자동 검사로 계산" : c.how),
      h("ul", {}, c.checks.map((t) => h("li", {}, t)))))),
    h("p", { class: "fine" }, "기준마다 1–5점(0.5점 단위)을 매기고 가중치를 곱해 100점 만점 종합 점수를 냅니다. 5점 흠잡을 데가 거의 없음 · 4점 작은 흠만 있음 · 3점 기본은 채웠지만 눈에 띄는 문제 · 2점 큰 문제가 여럿 · 1점 기준을 거의 채우지 못함. 기술 완성도는 자동 검사(잘림, 넘침, JS 오류)로 계산하고, 나머지는 평가 모델이 스크린샷·페이지 글·클릭 기록을 보고 매깁니다."));
}

function scopeSwitch(rub) {
  const ps = rub.prompts.filter((p) => RUNS.some((r) => r.prompt === p));
  if (ps.length < 2) return null;
  return h("div", { class: "seg", role: "radiogroup", "aria-label": "범위" },
    h("button", { role: "radio", "aria-checked": S.scope !== "category", onclick: () => { S.scope = "prompt"; ES.sel = null; render(); } }, `이 프롬프트`),
    h("button", { role: "radio", "aria-checked": S.scope === "category", onclick: () => { S.scope = "category"; ES.sel = null; render(); } }, `${rub.label} 전체 (${ps.length}개 프롬프트)`));
}

// ---------- winner card ----------
function why(it, lens, rub, items) {
  if (lens === "best") return ["종합 ", h("b", {}, it.score.toFixed(1)), `점으로 ${items.filter((x) => !partial(x)).length}개 중 1위입니다.`];
  if (lens === "key") return [`${keyCriterion(rub).label} `, h("b", {}, fmt1(it.crit[rub.key])), `점 · 종합 ${it.score.toFixed(1)}점입니다.`];
  const line = qualityLine(items);
  const best = rank(items, "best", rub).find((x) => x.eligible);
  const head = [h("b", {}, tokText(it.m.tokens)), " 토큰으로 품질선(", h("b", {}, line.toFixed(1)), "점)을 넘었습니다. "];
  if (best && best.id !== it.id && best.m.tokens) return [...head, `1위(${best.score.toFixed(1)}점)보다 출력 토큰을 `, h("b", {}, `${Math.round((1 - it.m.tokens / best.m.tokens) * 100)}%`), " 덜 썼습니다."];
  return [...head, "종합 1위가 출력 토큰도 가장 적게 썼습니다."];
}
function winnerCard(it, lens, rub, items) {
  const cat = S.scope === "category";
  const top2 = rank(items, "best", rub).filter((x) => x.eligible).slice(0, 2);
  const e = it.run.eval;
  return h("section", { class: "ev-win", "aria-label": "선정 결과" },
    h("button", { class: "win-shot", onclick: () => openDetail(it.run.id), "aria-label": `${it.label} 자세히 보기` }, it.thumb ? h("img", { src: it.thumb, alt: "" }) : null),
    h("div", { class: "win-body" },
      h("p", { class: "win-kicker" }, lenses(rub).find((l) => l.id === lens).label, it.anchor ? h("span", { class: "pill is-anchor" }, "기준 예시") : null),
      h("h2", {}, it.label),
      h("p", { class: "sub" }, [it.sub, coverageText(it)].filter(Boolean).join(" · ")),
      h("p", { class: "why" }, why(it, lens, rub, items)),
      h("div", { class: "metrics" }, [["종합", it.score.toFixed(1)], ["출력 토큰", tokText(it.m.tokens)], ["비용", fmtCost(it.m.cost)], ["시간", fmtTime(it.m.time)]].map(([k, v]) => h("div", {}, h("span", {}, k), h("b", {}, v)))),
      h("div", { class: "crit-rows" }, rub.criteria.flatMap((c) => [
        h("span", { class: c.id === rub.key ? "key" : null }, c.label), h("span", { class: "w" }, `${c.weight}%`),
        h("span", { class: "track" }, h("i", { style: `width:${((it.crit[c.id] ?? 0) / 5) * 100}%` })), scoreCell(it.crit[c.id])])),
      !cat && e?.summary ? h("p", { class: "win-sum" }, `“${e.summary}”`) : null,
      h("div", { class: "win-actions" },
        h("button", { class: "btn btn-sm btn-primary", onclick: () => openDetail(it.run.id) }, cat ? "가장 높은 실행 자세히" : "점수 근거와 결과 보기"),
        pageUrl(it.run) ? h("a", { class: "btn btn-sm", href: pageUrl(it.run), target: "_blank", rel: "noopener" }, "새 탭") : null,
        !cat && top2.length === 2 ? h("button", { class: "btn btn-sm", onclick: () => { S.sel = top2.map((x) => x.run.id); setView("compare"); } }, "1·2위 나란히 비교") : null)));
}

// ---------- scatter: quality against output tokens ----------
const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const c of kids.flat()) if (c != null) el.append(c instanceof Node ? c : document.createTextNode(c));
  return el;
};
const COLORS = { group: { baseline: "var(--s1)", skill: "var(--s3)", auto: "var(--s2)" }, model: { opus: "var(--s1)", sonnet: "var(--s2)", haiku: "var(--s3)", other: "var(--s-other)" } };
const colorOf = (it) => (ES.color === "model" ? COLORS.model[it.modelGroup] : COLORS.group[it.group]);
function tipEl() {
  let t = document.querySelector(".ev-tip");
  if (!t) { t = h("div", { class: "ev-tip", role: "tooltip", hidden: true }); document.body.append(t); }
  return t;
}
function showTip(e, it) {
  const t = tipEl();
  t.hidden = false;
  t.replaceChildren(h("b", {}, it.label), it.sub, h("br"), `종합 ${it.score.toFixed(1)} · 출력 토큰 ${tokText(it.m.tokens)} · ${fmtCost(it.m.cost)}`);
  t.style.left = `${Math.min(innerWidth - 300, e.clientX + 14)}px`;
  t.style.top = `${e.clientY + 14}px`;
}
function plot(items, rub, w) {
  const pts = items.filter((x) => x.m.tokens != null);
  if (pts.length < 2) return h("p", { class: "fine" }, "점이 둘 이상이어야 그립니다.");
  const W = 860, H = 400, m = { l: 52, r: 24, t: 26, b: 46 };
  const lx = (t) => Math.log10(t);
  const x0 = lx(Math.min(...pts.map((p) => p.m.tokens)) / 1.35), x1 = lx(Math.max(...pts.map((p) => p.m.tokens)) * 1.35);
  const ys = pts.map((p) => p.score);
  const y0 = Math.max(0, Math.floor((Math.min(...ys) - 6) / 10) * 10), y1 = 100;
  const X = (t) => m.l + ((lx(t) - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = (v) => m.t + (1 - (v - y0) / (y1 - y0)) * (H - m.t - m.b);
  const svg = s("svg", { class: "plot", viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "출력 토큰(가로, 로그 눈금)과 종합 점수(세로)의 산점도. 점을 누르면 순위표에서 그 줄을 표시합니다." });
  const grid = s("g", { class: "gridlines" });
  for (let v = y0; v <= y1; v += 10) { grid.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v) })); svg.append(s("text", { x: m.l - 8, y: Y(v) + 4, "text-anchor": "end" }, String(v))); }
  for (const t of [1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6]) if (lx(t) > x0 && lx(t) < x1) { grid.append(s("line", { x1: X(t), x2: X(t), y1: m.t, y2: H - m.b })); svg.append(s("text", { x: X(t), y: H - m.b + 18, "text-anchor": "middle" }, fmtK(t))); }
  svg.prepend(grid);
  svg.append(s("text", { class: "axis-title", x: (m.l + W - m.r) / 2, y: H - 6, "text-anchor": "middle" }, "출력 토큰 (로그 눈금) — 왼쪽일수록 적게 씀"));
  svg.append(s("text", { class: "axis-title", x: 14, y: m.t - 10 }, "종합 점수"));
  const line = qualityLine(items);
  svg.append(s("line", { class: "qline", x1: m.l, x2: W - m.r, y1: Y(line), y2: Y(line) }));
  svg.append(s("text", { class: "qline-label", x: W - m.r, y: Y(line) - 6, "text-anchor": "end" }, `품질선 ${line.toFixed(1)}`));
  const fr = frontier(pts.filter((p) => !partial(p)));
  if (fr.length > 1) {
    let d = `M${X(fr[0].m.tokens)},${Y(fr[0].score)}`;
    for (let i = 1; i < fr.length; i++) d += ` H${X(fr[i].m.tokens)} V${Y(fr[i].score)}`;
    svg.append(s("path", { class: "front", d }));
  }
  for (const it of pts.slice().sort((a, b) => (a.id === ES.sel) - (b.id === ES.sel))) {
    const cx = X(it.m.tokens), cy = Y(it.score), sel = it.id === ES.sel;
    const c = s("circle", {
      class: "pt" + (sel ? " sel" : ""), cx, cy, r: sel ? 9 : 6.5, fill: partial(it) ? "#fff" : colorOf(it),
      style: partial(it) ? `stroke:${colorOf(it)};stroke-width:2.5` : null, tabindex: 0, role: "button",
      "aria-label": `${it.label} ${it.sub}, 종합 ${it.score.toFixed(1)}점, 출력 토큰 ${tokText(it.m.tokens)}`,
    });
    const hit = s("circle", { class: "hit", cx, cy, r: 13 });
    const pick = () => { ES.sel = it.id; render(); requestAnimationFrame(() => document.querySelector(`tr[data-id="${CSS.escape(it.id)}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })); };
    for (const el of [c, hit]) {
      el.addEventListener("click", pick);
      el.addEventListener("mousemove", (e) => showTip(e, it));
      el.addEventListener("mouseleave", () => { tipEl().hidden = true; });
    }
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    svg.append(c, hit);
  }
  const used = [];
  for (const [it, label] of [[w.best, "최고 결과"], [w.efficient, "토큰 효율"], [w.key, keyCriterion(rub).label]]) {
    if (!it || it.m.tokens == null) continue;
    const cx = X(it.m.tokens), cy = Y(it.score);
    const stack = used.filter((u) => Math.abs(u.cx - cx) < 4 && Math.abs(u.cy - cy) < 4).length;
    const right = cx < W * 0.62;
    const tx = cx + (right ? 16 : -16), ty = cy - 14 - stack * 16;
    svg.append(s("line", { class: "ann-line", x1: cx + (right ? 7 : -7), y1: cy - 5, x2: tx, y2: ty + 3 }));
    svg.append(s("text", { class: "ann", x: tx + (right ? 3 : -3), y: ty, "text-anchor": right ? "start" : "end" }, label));
    used.push({ cx, cy });
  }
  return svg;
}
function scatter(items, rub, w) {
  const legend = ES.color === "model"
    ? Object.entries(MODEL_GROUPS).filter(([k]) => items.some((x) => x.modelGroup === k)).map(([k, label]) => h("span", {}, h("i", { class: "lg-dot", style: `background:${COLORS.model[k]}` }), `${label} ${items.filter((x) => x.modelGroup === k).length}`))
    : Object.entries(GROUPS).filter(([k]) => items.some((x) => x.group === k)).map(([k, label]) => h("span", {}, h("i", { class: "lg-dot", style: `background:${COLORS.group[k]}` }), `${label} ${items.filter((x) => x.group === k).length}`));
  return h("section", { class: "ev-panel chart-panel", "aria-label": "품질과 토큰" },
    h("div", { class: "ctrl" },
      h("span", { class: "lab" }, "색"),
      h("div", { class: "seg", role: "radiogroup", "aria-label": "점 색" }, [["group", "스킬 구성"], ["model", "모델"]].map(([k, t]) => h("button", { role: "radio", "aria-checked": ES.color === k, onclick: () => { ES.color = k; render(); } }, t)))),
    h("div", { class: "legend" }, legend,
      h("span", {}, h("i", { class: "ln" }), "효율 경계 (토큰을 덜 쓰고 점수도 높은 결과가 없는 점)"),
      h("span", {}, h("i", { class: "ln dash" }), `품질선 (1위 점수의 ${Math.round(qualityShare() * 100)}%)`),
      S.scope === "category" ? h("span", {}, h("i", { class: "lg-dot hollow" }), "빈 원: 일부 프롬프트만 돌린 설정") : null),
    plot(items, rub, w));
}

// ---------- ranking table ----------
const METRICS = [
  { k: "tokens", t: "출력 토큰", show: tokText },
  { k: "cost", t: "비용", show: fmtCost },
  { k: "time", t: "시간", show: fmtTime },
  { k: "turns", t: "턴", show: (x) => (x == null ? "–" : fmt1(Math.round(x * 10) / 10)) },
  { k: "tools", t: "도구 호출", show: (x) => (x == null ? "–" : String(Math.round(x))) },
  { k: "req", t: "요구 항목", show: (x) => (x == null ? "–" : `${Math.round(x * 100)}%`) },
];
function ledger(items, lens, rub) {
  const cat = S.scope === "category";
  let ranked = rank(items, lens, rub);
  const metric = ES.cols === "metric";
  if (metric && ES.sort) {
    const { k, dir } = ES.sort;
    ranked = ranked.slice().sort((a, b) => (a.m[k] == null) - (b.m[k] == null) || (a.m[k] - b.m[k]) * dir);
  }
  const w = winners(items, rub);
  const mine = !cat ? tourRecord(S.prompt).champion : null;
  // Everyone's tournament champions and likes, once the shared totals are in (votes.js).
  const cw = !cat ? crowd(S.prompt) : null;
  const people = (it) => {
    if (cat) return [];
    const c = cw?.by[it.id], l = likeCount(it.id);
    return [c ? h("span", { class: "mk crowd", title: "토너먼트에서 이 결과를 우승작으로 고른 사람 수" }, `♛ ${c}명`) : null, l ? h("span", { class: "mk likes", title: "좋아요 수" }, `♥ ${l}`) : null];
  };
  const marks = (it) => [w.best?.id === it.id ? "최고" : null, w.efficient?.id === it.id ? "효율" : null, w.key?.id === it.id ? keyCriterion(rub).label : null].filter(Boolean);
  const max = Object.fromEntries(METRICS.map((c) => [c.k, Math.max(0, ...items.map((x) => x.m[c.k] ?? 0)) || 1]));
  const rows = [];
  ranked.forEach((it, i) => {
    const prev = ranked[i - 1];
    if (!metric || !ES.sort) {
      if (it.partial && prev && !prev.partial) rows.push(h("tr", { class: "sep" }, h("td", { colspan: 99 }, "일부 프롬프트에서만 돌린 설정 — 카테고리 순위에서 뺐습니다")));
      else if (lens === "efficient" && !it.eligible && !it.partial && prev?.eligible) rows.push(h("tr", { class: "sep" }, h("td", { colspan: 99 }, `품질선 ${qualityLine(items).toFixed(1)}점 아래 — 토큰 효율 순위에서 뺐습니다`)));
    }
    const open = () => openDetail(it.run.id);
    rows.push(h("tr", { "data-id": it.id, class: [it.eligible ? "" : "out", it.rank === 1 && !(metric && ES.sort) ? "top1" : "", ES.sel === it.id ? "hi" : ""].join(" ").trim() || null },
      h("td", { class: "rk" }, it.rank ?? "–"),
      h("td", {}, h("button", { class: "who", onclick: open, title: cat ? "이 설정에서 점수가 가장 높은 실행을 엽니다" : "점수 근거와 결과 보기" },
        it.thumb ? h("img", { src: it.thumb, alt: "", loading: "lazy" }) : h("span", { class: "noimg" }),
        h("span", {}, h("b", {}, it.label), h("small", {}, [it.sub, cat ? coverageText(it) : null].filter(Boolean).join(" · "))))),
      h("td", { class: "n" }, h("div", { class: "tot" }, scoreBar(it.score), h("b", {}, it.score.toFixed(1)))),
      metric
        ? METRICS.map((c) => h("td", { class: "n mt" }, h("span", { class: "mbar", style: `width:${(100 * (it.m[c.k] ?? 0)) / max[c.k]}%` }), h("span", { class: "v" }, c.show(it.m[c.k]))))
        : [rub.criteria.map((c) => h("td", { class: "c" }, scoreCell(it.crit[c.id]))), h("td", { class: "n" }, tokText(it.m.tokens)), h("td", { class: "n" }, fmtCost(it.m.cost))],
      h("td", {}, h("div", { class: "marks" }, it.anchor ? h("span", { class: "mk anchor", title: "점수를 고정한 기준 예시" }, "기준 예시") : null, marks(it).map((t) => h("span", { class: "mk" }, t)), mine && it.id === mine ? crown() : null, ...people(it))),
      cat ? null : h("td", { class: "acts" }, h("button", { class: "btn btn-sm" + (isSel(it.id) ? " is-on" : ""), "aria-pressed": isSel(it.id), onclick: () => toggleSel(it.id) }, isSel(it.id) ? "✓ 담김" : "비교 담기"))));
  });
  const on = (k) => (lens === "efficient" && k === "tokens") || ((lens === "best" || lens === "overall") && k === "score") || (lens === "key" && k === rub.key);
  const sortTh = (c) => {
    const cur = ES.sort?.k === c.k;
    return h("th", { class: "n", "aria-sort": cur ? (ES.sort.dir > 0 ? "ascending" : "descending") : null },
      h("button", { onclick: () => { ES.sort = cur && ES.sort.dir < 0 ? { k: c.k, dir: 1 } : cur ? null : { k: c.k, dir: -1 }; render(); } }, c.t, cur ? (ES.sort.dir > 0 ? " ▲" : " ▼") : ""));
  };
  return h("div", { class: "ledger-wrap" }, h("table", { class: "ledger" },
    h("thead", {}, h("tr", {},
      h("th", {}, metric && ES.sort ? h("button", { onclick: () => { ES.sort = null; render(); }, title: "관점 순서로 되돌리기" }, "순위 ↺") : "순위"),
      h("th", {}, cat ? "설정 (프롬프트 평균)" : "결과"),
      h("th", { class: "n" + (on("score") ? " on" : "") }, "종합"),
      metric ? METRICS.map(sortTh) : [
        rub.criteria.map((c) => h("th", { class: "c" + (c.id === rub.key ? " key" : "") + (on(c.id) ? " on" : ""), title: c.checks.join(" / ") }, `${c.label} ${c.weight}`)),
        h("th", { class: "n" + (on("tokens") ? " on" : "") }, "출력 토큰"), h("th", { class: "n" }, "비용")],
      h("th", {}, "선정"),
      cat ? null : h("th", {}, h("span", { class: "sr" }, "비교")))),
    h("tbody", {}, rows)));
}

function waitingList(waiting) {
  if (!waiting.length) return null;
  return h("section", { class: "waiting", "aria-label": "평가 대기" },
    h("h3", {}, `평가 대기 ${waiting.length}개`),
    h("p", { class: "fine" }, "아직 평가하지 않았거나, 페이지·기준·평가 모델·평가 지시문이 바뀌어 다시 채점해야 하는 실행입니다. 순위에서 뺐고, npm run judge로 채점하면 들어갑니다."),
    h("ul", {}, waiting.map((r) => h("li", {}, h("button", { onclick: () => openDetail(r.id) }, thumbUrl(r) ? h("img", { src: thumbUrl(r), alt: "", loading: "lazy" }) : null, h("span", {}, `${runLabel(r)} · ${modelName(r)} · ${r.effort}`))))));
}

// ---------- the view ----------
export const ES = { cols: "score", sort: null, sel: null, color: "group" };
export function renderEval(v) {
  const rub = rubricFor(S.prompt);
  if (!rub) { v.append(h("div", { class: "empty" }, "이 프롬프트에는 평가 기준이 없습니다.")); return; }
  if (S.scope === "category" && rub.prompts.filter((p) => RUNS.some((r) => r.prompt === p)).length < 2) S.scope = "prompt";
  const cat = S.scope === "category";
  const { items, waiting } = cat ? categoryItems(rub) : promptItems();
  const ls = lenses(rub);
  if (!ls.some((l) => l.id === S.lens)) S.lens = "overall";
  const w = winners(items, rub);
  const j = DATA.evaluation?.judge;
  v.append(
    h("div", { class: "ev-head" },
      h("div", {}, h("h1", {}, cat ? `${rub.label} 전체 평가` : `${promptName(S.prompt)} 평가`),
        h("p", { class: "scope" }, cat
          ? `같은 스킬·모델·effort 설정을 프롬프트별 평균으로 묶었습니다 · 설정 ${items.length}개`
          : `평가한 실행 ${items.length}개${waiting.length ? ` · 평가 대기 ${waiting.length}개` : ""} · ${rub.label} 기준`)),
      h("div", { class: "push" }, scopeSwitch(rub))),
    rubricStrip(rub));
  if (!items.length) { v.append(h("div", { class: "empty" }, "아직 평가한 결과가 없습니다."), waitingList(waiting) ?? ""); return; }
  if (cat && items.every(partial)) v.append(h("p", { class: "ev-note" }, "모든 프롬프트를 평가한 설정이 아직 없어 순위를 매기지 않았습니다. 평가가 끝나면 채워집니다."));
  v.append(h("div", { class: "lens-tabs", role: "tablist", "aria-label": "보는 방식" }, ls.map((l) => h("button", {
    role: "tab", "aria-selected": S.lens === l.id, onclick: () => { S.lens = l.id; render(); },
  }, l.label, h("small", {}, l.id === "overall" ? `${items.length}개 전체` : w[l.id] ? `${w[l.id].label} · ${w[l.id].sub}` : "–")))));
  if (S.lens !== "overall" && w[S.lens]) v.append(winnerCard(w[S.lens], S.lens, rub, items));
  if (S.lens === "efficient") v.append(scatter(items, rub, w));
  v.append(
    h("div", { class: "ledger-tools" },
      h("p", { class: "lens-desc" }, ls.find((l) => l.id === S.lens).desc),
      h("div", { class: "seg", role: "radiogroup", "aria-label": "표에 보일 열" },
        [["score", "기준별 점수"], ["metric", "실행 지표"]].map(([k, t]) => h("button", { role: "radio", "aria-checked": ES.cols === k, onclick: () => { ES.cols = k; ES.sort = null; render(); } }, t)))),
    ledger(items, S.lens, rub),
    waitingList(waiting) ?? "",
    h("p", { class: "fine ev-foot" },
      `평가 모델 ${j?.modelId ?? "?"} · effort ${j?.effort ?? "?"}. `,
      RUNS.some((r) => r.eval?.anchor) ? "기준 예시는 사람이 확인해 점수를 고정한 결과로, 다른 결과를 채점할 때 눈금으로 씁니다. " : "",
      "비용은 토큰 사용량을 API 단가로 환산한 참고값이고, 시간은 Claude Code가 보고한 실행 시간(GPT는 벽시계 시간)입니다. ",
      cat ? "카테고리 전체는 필터와 상관없이 모든 실행을 씁니다." : "위 필터에 보이는 실행만 순위에 넣습니다."));
}
