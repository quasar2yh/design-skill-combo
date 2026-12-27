// The 토너먼트 view: the runs the filters show play a bracket until one is left. Groups of up to four, then 1:1 from
// the last four. Who made a run stays hidden until it is knocked out; the champion is revealed at the end. Runs added
// after a champion was chosen challenge it one at a time. Games stay in this browser; likes and champions also go to
// the shared totals when the site has a votes endpoint (votes.js).
import {
  S, DATA, RUNS, h, render, setView, runLabel, modelName, promptName, thumbUrl, pageUrl, runUrl, shotFor, fmtTime, fmtCost, fmtK,
  scaledFrame, scrolls, syncScroll, visibleRuns, rubricFor, scoreOf, fmtScore, tourRecord, setTourRecord, TOUR_KEY,
} from "./gallery.js";
import { crowd, isLiked, likeCount, setChampion, setLike, sharing } from "./votes.js";

// ---------- candidates ----------
const hash01 = (s) => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
const playable = (r) => r.status === "ok" && r.primary;
export const runById = (id) => RUNS.find((r) => r.id === id);
/** The runs the filters show, repeats included, strongest evaluation first (the seeds). Unscored runs follow in a fixed shuffle. */
export function candidates() {
  return visibleRuns().filter(playable)
    .sort((a, b) => (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1) || hash01(a.id) - hash01(b.id))
    .map((r) => r.id);
}
/** Every playable run of a prompt, whatever the filters show: what a champion was chosen from. */
const allRuns = (prompt) => RUNS.filter((r) => r.prompt === prompt && playable(r)).map((r) => r.id);
export const condition = (r) => ({ skill: runLabel(r), model: modelName(r), effort: r.effort });
export const conditionText = (r) => { const c = condition(r); return [c.skill, c.model, `effort ${c.effort}`].join(" · "); };
/** A run's evaluation score, or null for a prompt that is not scored. */
const scoreText = (r) => (rubricFor(r.prompt) ? fmtScore(scoreOf(r)) : null);

// ---------- bracket ----------
/**
 * One round from entrants in seed order. Above four, groups of up to four knock out as many as the round can while
 * the top seeds wait (bye); four left play two 1:1 semifinals, two the 1:1 final. Seeds are dealt in a snake so the
 * strong ones land in different groups.
 */
export function roundPlan(entrants) {
  const r = entrants.length;
  if (r <= 1) return null;
  if (r === 2) return { name: "결승", groups: [entrants.slice()], byes: [] };
  if (r === 3) return { name: "준결승", groups: [[entrants[1], entrants[2]]], byes: [entrants[0]] };
  if (r === 4) return { name: "준결승", groups: [[entrants[0], entrants[3]], [entrants[1], entrants[2]]], byes: [] };
  let need = r - 4;
  const sizes = [];
  let free = r;
  for (let k = Math.min(Math.floor(r / 4), Math.floor(need / 3)); k > 0; k--) { sizes.push(4); need -= 3; free -= 4; }
  while (need > 0 && free >= 2) { const s = Math.min(4, need + 1, free); sizes.push(s); need -= s - 1; free -= s; }
  const playing = r - free;
  const byes = entrants.slice(0, free);
  const pool = entrants.slice(free);
  const groups = sizes.map(() => []);
  const order = [];
  for (let i = 0; i < sizes.length; i++) order.push(i);
  for (let i = sizes.length - 1; i >= 0; i--) order.push(i);
  for (let p = 0, j = 0; p < playing; j++) { const g = order[j % order.length]; if (groups[g].length < sizes[g]) groups[g].push(pool[p++]); }
  return { name: null, groups, byes };
}
export function totalVotes(n) {
  let ids = [...Array(n).keys()];
  let votes = 0;
  while (ids.length > 1) {
    const pl = roundPlan(ids);
    votes += pl.groups.length;
    ids = [...pl.byes, ...pl.groups.map((g) => Math.min(...g))].sort((a, b) => a - b);
  }
  return votes;
}
/** Every round of a game: played groups, the one being played, and the ones still to come (sizes only). */
function schedule(g) {
  const rounds = [];
  const byRound = new Map();
  for (const p of g.picks) {
    if (!byRound.has(p.round)) rounds.push(byRound.set(p.round, { name: p.round, matches: [], byes: g.byes?.[p.round] ?? [] }).get(p.round));
    byRound.get(p.round).matches.push({ state: "done", ...p });
  }
  if (!g.plan) return rounds;
  let cur = byRound.get(g.plan.name);
  if (!cur) rounds.push(cur = { name: g.plan.name, matches: [], byes: g.plan.byes });
  cur.byes = g.plan.byes;
  g.plan.groups.forEach((ids, i) => { if (i >= g.mi) cur.matches.push({ state: i === g.mi ? "now" : "wait", size: ids.length, ids }); });
  if (g.challenge) return rounds;
  let r = g.plan.byes.length + g.plan.groups.length;
  let k = g.round;
  while (r > 1) {
    const pl = roundPlan([...Array(r).keys()]);
    k++;
    rounds.push({ name: pl.name ?? `${k}라운드`, matches: pl.groups.map((x) => ({ state: "later", size: x.length })), byes: pl.byes });
    r = pl.byes.length + pl.groups.length;
  }
  return rounds;
}

// ---------- bracket: a bar while folded, a board when open ----------
const BOARD_KEY = "dsb-board-open";
const boardOpen = (fallback = false) => { const v = localStorage.getItem(BOARD_KEY); return v == null ? fallback : v === "1"; };
const setBoardOpen = (v) => localStorage.setItem(BOARD_KEY, v ? "1" : "0");
/** One dot per match, grouped by round, ending in the crown. Clicking it opens or folds the board. */
function bracketHud(g, { open, onToggle }) {
  const rounds = schedule(g);
  const dot = (m) => h("i", { class: "dot-" + (m.state === "done" ? (g.champion && m.winner === g.champion ? "path" : "done") : m.state) });
  const count = g.champion ? "우승 결정" : g.challenge ? `도전전 ${Math.min(g.played + 1, g.total)}/${g.total}` : `${Math.min(g.played + 1, g.total)}/${g.total}판`;
  return h("button", { class: "hud" + (open ? " open" : ""), "aria-expanded": open, "aria-controls": "board", onclick: onToggle },
    h("span", { class: "hud-title" }, "대진표"),
    h("ol", { class: "hud-rounds" }, rounds.map((rd) => {
      const st = rd.matches.every((m) => m.state === "done") ? "done" : rd.matches.some((m) => m.state === "now") ? "now" : "later";
      return h("li", { class: "hud-seg " + st }, h("span", { class: "seg-name" }, rd.name), h("span", { class: "dots", "aria-label": `${rd.matches.filter((m) => m.state === "done").length}/${rd.matches.length}판` }, rd.matches.map(dot)));
    }), h("li", { class: "hud-seg crown-seg" + (g.champion ? " won" : "") }, crownSvg(20))),
    h("span", { class: "hud-count" }, count),
    h("span", { class: "hud-toggle" }, open ? "접기" : "펼치기", h("span", { class: "chev", "aria-hidden": "true" }, "▾")));
}
/** The whole bracket as rounds left to right. Runs still in play stay anonymous; knocked-out ones show who made them. */
function bracketBoard(g, { fresh = 0 } = {}) {
  const rounds = schedule(g);
  const out = new Map(g.out.map((o) => [o.id, o]));
  const alive = (id) => !g.champion && !out.has(id);
  const onPath = (m) => g.champion && m.winner === g.champion;
  const av = (id, cls = "") => {
    if (!id) return h("span", { class: "av unknown" + cls, tabindex: "0", "data-tip": "아직 정해지지 않은 자리" }, "?");
    const r = runById(id);
    const o = out.get(id);
    const tip = alive(id) ? "아직 남아 있는 결과 · 조건은 끝날 때 공개" : [conditionText(r), scoreText(r), o ? `${o.no}판에서 탈락` : "우승작"].filter(Boolean).join(" · ");
    return h("span", { class: "av" + cls, tabindex: "0", "data-id": id, "data-tip": tip }, h("img", { src: thumbUrl(r), alt: "" }));
  };
  const card = (m) => {
    if (m.state === "done") {
      const ids = m.ids ?? [m.winner, ...m.losers];
      return h("div", { class: "match done" + (m.no === fresh ? " fresh" : "") + (onPath(m) ? " path" : ""), "data-winner": m.winner },
        h("div", { class: "match-head" }, `${m.no}판`, h("span", {}, m.size > 2 ? `${m.size}개` : "1:1")),
        h("div", { class: "avs" }, ids.map((id) => av(id, id === m.winner ? " win" : " lose"))));
    }
    return h("div", { class: "match " + m.state },
      h("div", { class: "match-head" }, m.state === "now" ? "지금" : m.state === "wait" ? "다음" : "", h("span", {}, m.size > 2 ? `${m.size}개` : "1:1")),
      h("div", { class: "avs" }, (m.ids ?? Array(m.size).fill(null)).map((id) => av(id))));
  };
  const cols = rounds.map((rd) => h("section", { class: "bcol" },
    h("h4", {}, rd.name, h("span", {}, `${rd.matches.length}판`)),
    h("div", { class: "bcol-body" },
      rd.byes?.length ? h("div", { class: "match byes" + (g.champion && rd.byes.includes(g.champion) ? " path" : "") }, h("div", { class: "match-head" }, "부전승", h("span", {}, `${rd.byes.length}개`)), h("div", { class: "avs" }, rd.byes.map((id) => av(id, id === g.champion ? " bye on-path" : " bye")))) : null,
      rd.matches.map(card))));
  const champ = h("section", { class: "bcol champ-col" + (g.champion ? " won" : "") },
    h("h4", {}, "우승"),
    h("div", { class: "bcol-body" }, h("div", { class: "match crown-slot", "data-winner": g.champion ?? "" }, crownSvg(30), g.champion ? av(g.champion, " champ") : h("span", { class: "av unknown big" }, "?"))));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("board-lines");
  svg.setAttribute("aria-hidden", "true");
  const inner = h("div", { class: "board-inner" }, svg, cols, champ);
  const board = h("div", { class: "board", id: "board", role: "region", "aria-label": "대진표" }, inner);
  // On a narrow screen the board scrolls sideways: keep the current match (or the crown) in view until the reader
  // moves the board themselves.
  let touched = false;
  for (const ev of ["pointerdown", "wheel", "touchstart", "keydown"]) board.addEventListener(ev, () => { touched = true; }, { passive: true, once: true });
  const place = () => {
    if (touched || !board.clientWidth || board.scrollWidth <= board.clientWidth) return;
    const at = g.champion ? inner.querySelector(".crown-slot") : inner.querySelector(".match.now") ?? inner.querySelector(".match.fresh");
    if (!at) return;
    const r = at.getBoundingClientRect();
    board.scrollLeft = r.left - inner.getBoundingClientRect().left + r.width / 2 - board.clientWidth / 2;
  };
  new ResizeObserver(() => { drawLines(inner, g); place(); }).observe(inner);
  new ResizeObserver(place).observe(board);
  setTimeout(place, 400);
  tipHost(board);
  return board;
}
/** Elbow lines from each finished match (or bye) to the match its winner went on to. */
function drawLines(inner, g) {
  const svg = inner.querySelector(".board-lines");
  const box = inner.getBoundingClientRect();
  if (!box.width) return;
  svg.setAttribute("width", inner.scrollWidth); svg.setAttribute("height", inner.scrollHeight);
  const cols = [...inner.querySelectorAll(".bcol")];
  const paths = [];
  for (let c = 1; c < cols.length; c++) {
    const prev = cols[c - 1];
    const seen = new Set();
    const sources = [...prev.querySelectorAll(".match")];
    const targets = c === cols.length - 1 ? [...cols[c].querySelectorAll(".crown-slot")] : [...cols[c].querySelectorAll(".match")];
    for (const t of targets) {
      const ids = t.classList.contains("crown-slot") ? [t.dataset.winner].filter(Boolean) : [...t.querySelectorAll(".av[data-id]")].map((a) => a.dataset.id);
      // The champion first, so a shared bye line is drawn in gold.
      for (const id of [...ids].sort((x, y) => (y === g.champion) - (x === g.champion))) {
        const src = [...prev.querySelectorAll(`.match[data-winner="${id}"]`)].pop() ?? prev.querySelector(`.byes .av[data-id="${id}"]`)?.closest(".match");
        const key = `${sources.indexOf(src)}:${targets.indexOf(t)}`;
        if (!src || seen.has(key)) continue;
        seen.add(key);
        const a = src.getBoundingClientRect();
        const b = t.getBoundingClientRect();
        const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
        const x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
        const mx = (x1 + x2) / 2;
        // Gold only along the champion's own way; a bye box sends other runs on too.
        const cls = [src.classList.contains("byes") ? "bye" : "done", g.champion && id === g.champion ? "path" : ""].join(" ").trim();
        paths.push(`<path class="${cls}${src.classList.contains("fresh") ? " fresh" : ""}" d="M${x1} ${y1}H${mx}V${y2}H${x2}"/>`);
      }
    }
  }
  // Lines leaving the same box share their first stretch: draw the champion's last so it stays on top.
  svg.innerHTML = [...paths.filter((p) => !p.includes(" path")), ...paths.filter((p) => p.includes(" path"))].join("");
}
/** One floating label for every thumbnail on the board: hover, focus or tap. */
function tipHost(board) {
  let tip = document.querySelector(".bk-tip");
  if (!tip) { tip = h("div", { class: "bk-tip", role: "tooltip" }); document.body.append(tip); }
  const show = (e) => {
    const a = e.target.closest?.(".av");
    if (!a || !board.contains(a)) { tip.classList.remove("on"); return; }
    tip.textContent = a.dataset.tip;
    const r = a.getBoundingClientRect();
    tip.classList.add("on");
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
    tip.style.top = `${r.top - tip.offsetHeight - 8 < 8 ? r.bottom + 8 : r.top - tip.offsetHeight - 8}px`;
  };
  board.addEventListener("pointerover", show);
  board.addEventListener("focusin", show);
  board.addEventListener("click", show);
  board.addEventListener("pointerleave", () => tip.classList.remove("on"));
  board.addEventListener("focusout", () => tip.classList.remove("on"));
  board.addEventListener("scroll", () => tip.classList.remove("on"), true);
}

// ---------- a game ----------
const LETTERS = ["A", "B", "C", "D"];
function newGame(prompt, seeds) {
  const g = { prompt, seeds, round: 0, plan: null, mi: 0, played: 0, total: totalVotes(seeds.length), marks: {}, picks: [], out: [], champion: null, challenge: null, history: [] };
  startRound(g, seeds);
  return g;
}
function startRound(g, entrants) {
  if (entrants.length <= 1) { g.champion = entrants[0] ?? null; g.plan = null; return; }
  g.round++;
  const plan = roundPlan(entrants);
  g.plan = { ...plan, name: plan.name ?? `${g.round}라운드`, winners: [] };
  if (plan.byes.length) (g.byes ??= {})[g.plan.name] = plan.byes.slice();
  g.mi = 0;
  for (const b of plan.byes) (g.marks[b] ??= []).push("bye");
}
const match = (g) => g.plan?.groups[g.mi] ?? null;
function pick(g, winner) {
  const m = match(g);
  if (!m || !m.includes(winner)) return;
  const { history, ...rest } = g;
  g.history = [JSON.stringify(rest)]; // only the last pick can be undone
  const losers = m.filter((id) => id !== winner);
  const no = ++g.played;
  (g.marks[winner] ??= []).push(g.challenge ? "defend" : m.length === 2 ? "win1" : "win");
  g.picks.push({ no, round: g.plan.name, size: m.length, ids: m.slice(), winner, losers });
  for (const l of losers) g.out.push({ id: l, no, round: g.plan.name, size: m.length, beatenBy: winner });
  g.plan.winners.push(winner);
  g.mi++;
  if (g.challenge) {
    if (g.mi < g.plan.groups.length) g.plan.groups[g.mi][0] = winner;
    else { g.champion = winner; g.plan = null; }
  } else if (g.mi >= g.plan.groups.length) {
    const seed = (id) => g.seeds.indexOf(id);
    startRound(g, [...g.plan.byes, ...g.plan.winners].sort((a, b) => seed(a) - seed(b)));
  }
  save(g);
}
function undoPick(g) {
  if (g.champion) return false; // the champion vote is already sent
  const prev = g.history.pop();
  if (!prev) return false;
  const keep = g.history;
  for (const k of Object.keys(g)) delete g[k];
  Object.assign(g, JSON.parse(prev), { history: keep });
  save(g);
  return true;
}
/** Runs added after the champion was chosen each play the champion once; the winner keeps the crown. */
function newChallenge(prompt, champion, comers, base = {}) {
  const g = { ...newGame(prompt, [champion]), ...base, champion: null, challenge: { champion, newcomers: comers }, history: [] };
  g.round = 1;
  g.total = comers.length;
  g.played = 0;
  g.picks = [];
  g.out = [];
  g.plan = { name: "도전전", groups: comers.map((n) => [champion, n]), byes: [], winners: [] };
  g.mi = 0;
  return g;
}
function marksOf(g, id) {
  const m = g.marks[id] ?? [];
  return { defend: m.filter((x) => x === "defend").length };
}
const markGlyphs = (g, id) => (g.marks[id] ?? []).filter((x) => x !== "defend").map((x) => (x === "bye" ? "○" : "●")).join("");

// ---------- this browser's record ----------
function save(g) {
  const rec = tourRecord(g.prompt);
  rec.game = { ...g, history: g.history.slice(-30) };
  if (g.champion) { rec.champion = g.champion; rec.pool = allRuns(g.prompt); rec.at = new Date().toISOString(); setChampion(g.prompt, g.champion); }
  else if (!g.challenge) { delete rec.champion; delete rec.pool; delete rec.at; }
  localStorage.setItem(TOUR_KEY(g.prompt), JSON.stringify(rec));
}
function resumeGame(prompt) {
  const g = tourRecord(prompt).game;
  return g ? { ...g, history: g.history ?? [] } : null;
}
/** Runs that arrived after this browser's champion was chosen. */
function newcomers(prompt) {
  const rec = tourRecord(prompt);
  if (!rec.champion || !rec.pool) return [];
  return allRuns(prompt).filter((id) => !rec.pool.includes(id));
}
/** A champion shared in a link, kept for this tab until the reader has chosen their own. */
const FRIEND = (prompt) => `dsb-friend:${prompt}`;

// ---------- parts ----------
function likeButton(id) {
  const n = likeCount(id);
  const b = h("button", { class: "like", "data-run": id, "aria-pressed": isLiked(id), title: sharing() ? "좋아요 (익명으로 모아 함께 셉니다)" : "좋아요 (이 브라우저에 남습니다)" },
    h("span", { "aria-hidden": "true" }, "♥"), "좋아요", h("span", { class: "like-n" }, n ? String(n) : ""));
  b.addEventListener("click", (e) => { e.stopPropagation(); setLike(id, !isLiked(id)); });
  return b;
}
/** A knocked-out run: now its conditions are shown, and its evaluation score if it has one. */
function revealCard(g, o) {
  const r = runById(o.id);
  if (!r) return null;
  const c = condition(r);
  return h("li", { class: "out-card" },
    h("a", { class: "out-thumb", href: pageUrl(r), target: "_blank", rel: "noopener", title: "새 창에서 열기" }, h("img", { src: thumbUrl(r), alt: "", loading: "lazy" })),
    h("div", { class: "out-body" },
      h("div", { class: "out-cond" }, h("b", {}, c.skill), h("span", {}, `${c.model} · ${c.effort}${r.rep > 1 ? ` · 반복 #${r.rep}` : ""}`)),
      h("div", { class: "out-meta" }, h("span", {}, `${o.no}판 ${o.round}${o.size > 2 ? ` · ${o.size}개 중` : " · 1:1"}`), scoreText(r) ? h("span", { class: "out-score" }, scoreText(r)) : null, markGlyphs(g, o.id) ? h("span", { class: "glyphs", title: "● 이긴 판 · ○ 부전승" }, markGlyphs(g, o.id)) : null),
      likeButton(o.id)));
}
function outList(g) {
  if (!g.out.length) return h("p", { class: "fine" }, "탈락한 결과가 없습니다.");
  return h("ol", { class: "out-list" }, [...g.out].sort((a, b) => b.no - a.no).map((o) => revealCard(g, o)));
}
const isPhone = () => matchMedia("(max-width: 700px)").matches;
/** The live pages of a 1:1, side by side at 1440px and scaled down; scrolling one scrolls the other. */
function liveDuel(g, onPick, { sync = true } = {}) {
  const m = match(g);
  const wrap = h("div", { class: "duel" });
  const phone = isPhone();
  const sw = h("div", { class: "duel-switch seg", role: "radiogroup", "aria-label": "보고 있는 후보" }, m.map((id, i) =>
    h("button", { role: "radio", "aria-checked": i === 0, onclick: () => {
      sw.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-checked", j === i));
      wrap.querySelectorAll(".duel-col").forEach((c, j) => c.classList.toggle("on", j === i));
    } }, `후보 ${LETTERS[i]}`)));
  wrap.append(sw);
  m.forEach((id, i) => {
    const r = runById(id);
    const vp = h("div", { class: "viewport" }, scaledFrame(pageUrl(r), phone ? 390 : 1440));
    wrap.append(h("div", { class: "duel-col" + (i === 0 ? " on" : ""), "data-id": id },
      h("div", { class: "duel-head" }, h("span", { class: "letter" }, LETTERS[i]), champBadge(g, id), streakBadge(g, id), h("a", { class: "btn btn-sm btn-ghost push", href: pageUrl(r), target: "_blank", rel: "noopener" }, "새 창")),
      vp,
      h("button", { class: "btn pick", onclick: () => onPick(id) }, `${LETTERS[i]}가 더 좋아요`, h("kbd", {}, i ? "→" : "←"))));
  });
  let on = sync;
  syncScroll(wrap, () => on);
  wrap.toggleSync = (v) => { on = v; };
  return wrap;
}
function champBadge(g, id) {
  if (!g.challenge || id !== g.plan?.groups[g.mi]?.[0]) return null;
  const d = marksOf(g, id).defend;
  return h("span", { class: "crown-badge", title: "지금 우승작" }, crownSvg(14), d ? `방어 ${d}회` : "우승작");
}
/** ● for each group this run has won, ○ for each bye, in this tournament only. */
function streakBadge(g, id) {
  const glyphs = markGlyphs(g, id);
  return glyphs ? h("span", { class: "glyphs", title: "● 이긴 판 · ○ 부전승" }, glyphs) : null;
}
/** 3–4 candidates as screenshots: the whole page scrolls inside each card; a click opens it large. */
function shotGrid(g, onPick) {
  const m = match(g);
  return h("div", { class: "t-grid n" + m.length }, m.map((id, i) => {
    const r = runById(id);
    const s = shotFor(r);
    const full = s?.full ? runUrl(r, s.full) : thumbUrl(r);
    return h("figure", { class: "cand", "data-id": id },
      h("figcaption", {}, h("span", { class: "letter" }, LETTERS[i]), streakBadge(g, id),
        h("button", { class: "btn btn-sm btn-ghost push", onclick: () => zoom(r, LETTERS[i], () => onPick(id)) }, "크게 보기"),
        h("a", { class: "btn btn-sm btn-ghost", href: pageUrl(r), target: "_blank", rel: "noopener" }, "새 창")),
      h("div", { class: "shot-scroll", tabindex: "0", "aria-label": `후보 ${LETTERS[i]} 전체 화면` }, h("img", { src: full, alt: `후보 ${LETTERS[i]}`, loading: "lazy" })),
      h("button", { class: "btn pick", onclick: () => onPick(id) }, `${LETTERS[i]} 고르기`, h("kbd", {}, i + 1)));
  }));
}
function zoom(r, letter, onPick) {
  const d = h("dialog", { class: "zoom" },
    h("header", {}, h("b", {}, `후보 ${letter}`), h("span", { class: "fine" }, "실제 페이지입니다. 조작해 볼 수 있습니다."),
      h("button", { class: "btn btn-sm", onclick: () => { d.close(); onPick(); } }, `${letter} 고르기`),
      h("button", { class: "icon-btn", "aria-label": "닫기", onclick: () => d.close() }, "×")),
    h("iframe", { src: pageUrl(r), title: `후보 ${letter}` }));
  d.addEventListener("close", () => d.remove());
  document.body.append(d);
  d.showModal();
}
function crownSvg(size = 48) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 48 36"); s.setAttribute("width", size); s.setAttribute("height", Math.round(size * 0.75)); s.setAttribute("aria-hidden", "true"); s.classList.add("crown");
  s.innerHTML = '<path d="M4 30 2 8l12 10L24 2l10 16L46 8l-2 22z" fill="currentColor"/><rect x="4" y="31" width="40" height="4" rx="1.5" fill="currentColor"/><circle cx="24" cy="2.5" r="2.5" fill="currentColor"/><circle cx="2.5" cy="8" r="2.5" fill="currentColor"/><circle cx="45.5" cy="8" r="2.5" fill="currentColor"/>';
  return s;
}
const championFacts = (r) => [["평가 점수", scoreText(r)], ["시간", fmtTime(r.durationMs ?? r.wallMs)], ["비용", r.runner === "codex" ? "–" : fmtCost(r.costUsd)], ["출력 토큰", fmtK(r.usage?.output)]].filter(([, v]) => v != null);
const pathOf = (g, id) => g.picks.filter((p) => p.winner === id).map((p) => `${p.no}판 ${p.round}${p.size > 2 ? `(${p.size}개)` : ""}`);

// ---------- sharing ----------
/** The share page of a run (site writes share/<run id>.html with a preview card), or the gallery link if there is none. */
function shareUrl(g) {
  const base = DATA.pagesUrl ?? new URL(".", location.href).toString();
  return DATA.sharePages ? `${base}share/${encodeURIComponent(g.champion)}.html` : `${base}#${new URLSearchParams({ p: g.prompt, view: "tournament", champ: g.champion })}`;
}
async function shareLink(g, toast) {
  const r = runById(g.champion);
  const data = { title: `토너먼트 우승: ${conditionText(r)}`, text: `${promptName(g.prompt)} 결과 ${g.seeds.length}개 중 내가 고른 우승작`, url: shareUrl(g) };
  if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(data.url); toast("링크를 복사했어요. 메신저에 붙여 넣으면 우승작 미리보기가 함께 보입니다."); }
  catch { toast(data.url); }
}
/** A 1080×1350 card: the champion's first screen, its conditions and score, drawn on a canvas. */
async function shareCard(g) {
  const r = runById(g.champion);
  await document.fonts?.load?.("700 40px Pretendard");
  const c = h("canvas", { width: 1080, height: 1350 });
  const x = c.getContext("2d");
  x.fillStyle = "#f3f2ec"; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = "#2f6b57"; x.font = "600 34px Pretendard, sans-serif"; x.fillText(`${promptName(g.prompt)} · 결과 ${g.seeds.length}개 중 내가 고른 우승작`, 72, 120);
  const img = await new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = thumbUrl(r); });
  x.save(); roundRect(x, 72, 170, 936, 585, 24); x.clip();
  if (img) x.drawImage(img, 0, 0, img.width, img.width * 0.625, 72, 170, 936, 585); else { x.fillStyle = "#e9e8e1"; x.fillRect(72, 170, 936, 585); }
  x.restore();
  x.strokeStyle = "#d7d5cb"; x.lineWidth = 2; roundRect(x, 72, 170, 936, 585, 24); x.stroke();
  const c2 = condition(r);
  x.fillStyle = "#161c1a"; x.font = "800 64px Pretendard, sans-serif"; fitText(x, c2.skill, 72, 860, 936);
  x.font = "500 40px Pretendard, sans-serif"; x.fillStyle = "#3d4643"; x.fillText(`${c2.model} · effort ${c2.effort}`, 72, 920);
  championFacts(r).forEach(([k, v], i) => {
    const cx = 72 + i * 236;
    x.fillStyle = "#66706c"; x.font = "500 28px Pretendard, sans-serif"; x.fillText(k, cx, 1030);
    x.fillStyle = "#161c1a"; x.font = "700 44px Pretendard, sans-serif"; x.fillText(v, cx, 1084);
  });
  x.fillStyle = "#66706c"; x.font = "500 28px Pretendard, sans-serif"; x.fillText(`토너먼트 ${g.total}판 · design-skill-combo`, 72, 1270);
  return c;
}
function fitText(x, t, l, y, max) {
  const size = parseInt(x.font.match(/(\d+)px/)[1], 10);
  const w = x.measureText(t).width;
  if (w > max) x.font = x.font.replace(/\d+px/, `${Math.floor((size * max) / w)}px`);
  x.fillText(t, l, y);
}
function roundRect(x, l, t, w, hh, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
async function shareImage(g, toast) {
  const canvas = await shareCard(g);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  const file = new File([blob], `우승작-${g.prompt}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "내 토너먼트 우승작" }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = h("a", { href: URL.createObjectURL(blob), download: file.name });
  a.click();
  toast("이미지를 내려받았어요. 휴대폰에서는 공유 창이 바로 열립니다.");
}
let toastEl = null;
function toast(msg) {
  if (!toastEl) { toastEl = h("div", { class: "toast", role: "status" }); document.body.append(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove("on"), 3200);
}

// ---------- the view ----------
let G = null;
let lastPick = 0;
let syncOn = true;
let champBoard = true;
/** A game is being played (or its champion shown): the filters then stay out of the way. */
export const inGame = () => Boolean(G && G.prompt === S.prompt && (G.champion || match(G)));

function start() {
  const seeds = candidates();
  setTourRecord(S.prompt, { game: null, champion: null, pool: null, seen: true });
  G = newGame(S.prompt, seeds);
  lastPick = 0;
  save(G);
  render();
  scrollTo({ top: 0 });
}
function choose(id) {
  const cards = document.querySelectorAll(".stage [data-id]");
  for (const c of cards) c.classList.add(c.dataset.id === id ? "chosen" : "gone");
  setTimeout(() => {
    pick(G, id);
    lastPick = G.played;
    render();
    if (G.champion) scrollTo({ top: 0 });
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
}
function undo() { if (G && undoPick(G)) { lastPick = 0; render(); toast("직전 선택을 되돌렸습니다."); } }
document.addEventListener("keydown", (e) => {
  if (S.view !== "tournament" || !G || document.querySelector("dialog[open]") || e.target.closest?.("input, textarea, select")) return;
  const m = match(G);
  if (e.key === "Backspace") { e.preventDefault(); undo(); return; }
  if (!m) return;
  if (m.length === 2 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); choose(m[e.key === "ArrowLeft" ? 0 : 1]); }
  const n = Number(e.key);
  if (n >= 1 && n <= m.length) choose(m[n - 1]);
});

/** The bracket bar; open, the board right under it. Folded or open is remembered while playing. */
function bracket() {
  const open = G.champion ? champBoard : boardOpen(false);
  const toggle = () => { if (G.champion) champBoard = !champBoard; else setBoardOpen(!open); render(); };
  return [bracketHud(G, { open, onToggle: toggle }), open ? bracketBoard(G, { fresh: lastPick }) : null];
}
function stage() {
  const m = match(G);
  const body = m.length === 2 ? liveDuel(G, choose, { sync: syncOn }) : shotGrid(G, choose);
  return h("section", { class: "stage", "aria-label": "지금 고르는 판" },
    h("div", { class: "stage-head" },
      h("h2", {}, G.challenge ? "도전전" : G.plan.name, m.length === 2 ? " · 1:1" : ` · ${m.length}개 중 하나`),
      h("span", { class: "push" }),
      m.length === 2 && scrolls() ? h("label", { class: "check sync-opt" }, h("input", { type: "checkbox", checked: syncOn, onchange: (e) => { syncOn = e.target.checked; body.toggleSync?.(syncOn); } }), "스크롤 함께") : null,
      h("button", { class: "btn btn-sm", disabled: !G.history.length || Boolean(G.champion), onclick: undo }, "되돌리기", h("kbd", {}, "⌫"))),
    body);
}
function fallen() {
  const recent = [...G.out].sort((a, b) => b.no - a.no);
  return h("section", { class: "fallen", "aria-label": "탈락한 결과" },
    h("div", { class: "fallen-head" }, h("h2", {}, `탈락 ${G.out.length}`), h("p", { class: "fine" }, `진 결과는 바로 조건${rubricFor() ? "과 평가 점수를" : "을"} 공개합니다. 이긴 결과는 끝날 때까지 숨깁니다.`)),
    recent.length ? h("ol", { class: "strip" }, recent.map((o) => { const li = revealCard(G, o); if (li && o.no === lastPick) li.classList.add("new"); return li; }))
      : h("p", { class: "fine" }, "아직 탈락한 결과가 없습니다."));
}
function friendLine() {
  const id = sessionStorage.getItem(FRIEND(G.prompt));
  const r = id && runById(id);
  if (!r) return null;
  return h("p", { class: "friend" }, id === G.champion ? "링크를 보낸 사람도 이 결과를 골랐어요." : ["링크를 보낸 사람은 ", h("b", {}, conditionText(r)), " 결과를 골랐어요."]);
}
/** What everyone else's tournaments on this prompt ended with, once the shared totals are in. */
function crowdLine() {
  const c = crowd(G.prompt);
  if (!c || !c.total) return null;
  if (c.total === 1) return h("p", { class: "crowd" }, "이 프롬프트의 토너먼트를 끝낸 사람은 아직 나뿐입니다.");
  const same = c.by[G.champion] ?? 0;
  const top = c.top && c.top.run !== G.champion && c.top.n > same ? runById(c.top.run) : null;
  return h("p", { class: "crowd" }, `토너먼트를 끝낸 ${c.total}명 중 ${same}명이 같은 결과를 골랐습니다.`,
    top ? [" 가장 많이 고른 결과는 ", h("b", {}, conditionText(top)), ` (${c.top.n}명)입니다.`] : same > 1 ? " 가장 많이 고른 결과입니다." : "");
}
function champion() {
  const r = runById(G.champion);
  const c = condition(r);
  const defended = marksOf(G, G.champion).defend;
  const conf = h("div", { class: "confetti", "aria-hidden": "true" });
  const colors = ["#2f6b57", "#b08419", "#e0743a", "#0f8a74", "#d7c27a"];
  for (let i = 0; i < 22; i++) conf.append(h("i", { style: `left:${(i * 37) % 100}%;background:${colors[i % colors.length]};--d:${7 + (i % 5) * 1.3}s;--delay:${(i % 11) * 0.7}s;--fall:${560 + (i % 4) * 60}px;--spin:${(i % 2 ? 1 : -1) * (200 + i * 9)}deg` }));
  return [
    h("section", { class: "hero", "aria-label": "우승작" }, conf,
      h("a", { class: "hero-shot", href: pageUrl(r), target: "_blank", rel: "noopener" }, h("img", { src: thumbUrl(r), alt: "우승작 화면" })),
      h("div", { class: "hero-body" },
        crownSvg(56),
        h("h1", {}, c.skill),
        h("p", { class: "hero-model" }, `${c.model} · effort ${c.effort}${r.rep > 1 ? ` · 반복 #${r.rep}` : ""}`),
        h("p", { class: "hero-lead" }, G.challenge ? `도전 ${G.challenge.newcomers.length}개를 막아 낸 내 우승작입니다.` : `결과 ${G.seeds.length}개 중 내가 고른 우승작입니다.`, defended ? ` 방어 ${defended}회.` : ""),
        friendLine(),
        crowdLine(),
        h("dl", { class: "champ-facts" }, championFacts(r).map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v)))),
        h("p", { class: "champ-path" }, "우승까지: ", pathOf(G, G.champion).join(" → ") || "부전승으로 올라옴"),
        h("div", { class: "hero-actions" },
          h("a", { class: "btn btn-primary", href: pageUrl(r), target: "_blank", rel: "noopener" }, "결과 열기"),
          h("button", { class: "btn", onclick: () => shareLink(G, toast) }, "링크 공유"),
          h("button", { class: "btn", onclick: () => shareImage(G, toast) }, "이미지 공유"),
          likeButton(G.champion),
          rubricFor() ? h("button", { class: "btn btn-ghost", onclick: () => setView("eval") }, "평가에서 보기") : null,
          h("button", { class: "btn btn-ghost", onclick: start }, "다시 하기")))),
    h("section", { class: "after", "aria-label": "대진표" }, h("h2", {}, "우승까지 온 길"), ...bracket().filter(Boolean)),
    h("section", { class: "after", "aria-label": "탈락한 결과" }, h("h2", {}, `탈락한 결과 ${G.out.length}개`), outList(G)),
  ];
}
/** The screen before any picking: what this is, how long it takes, and a way out to the results. */
function gate() {
  const prompt = S.prompt;
  const p = DATA.prompts.find((x) => x.id === prompt);
  const n = candidates().length;
  const saved = resumeGame(prompt);
  const rec = tourRecord(prompt);
  const fresh = newcomers(prompt);
  if (!rec.seen) setTourRecord(prompt, { seen: true });
  let lead, actions;
  if (rec.champion && fresh.length) {
    lead = [h("b", {}, `새 결과 ${fresh.length}개`), "가 내 우승작에 도전합니다. 한 판씩 1:1로 붙습니다."];
    actions = [h("button", { class: "btn btn-primary btn-lg", onclick: () => { G = newChallenge(prompt, rec.champion, fresh, { marks: rec.game?.marks ?? {}, seeds: rec.game?.seeds ?? [rec.champion] }); lastPick = 0; render(); } }, `도전전 ${fresh.length}판 시작`)];
  } else if (saved && !saved.champion && saved.played > 0) {
    lead = ["하던 토너먼트가 있습니다. ", h("b", {}, `${saved.played}판`), ` 치렀고 ${saved.total - saved.played}판 남았습니다.`];
    actions = [h("button", { class: "btn btn-primary btn-lg", onclick: () => { G = resumeGame(prompt); render(); } }, "이어서 하기"), h("button", { class: "btn btn-lg", onclick: start }, "처음부터")];
  } else if (n < 2) {
    lead = ["필터에 보이는 성공한 결과가 ", h("b", {}, `${n}개`), "라 토너먼트를 열 수 없습니다. 위 필터를 넓혀 주세요."];
    actions = [];
  } else {
    lead = ["결과 ", h("b", {}, `${n}개`), "를 ", h("b", {}, `${totalVotes(n)}판`), " 만에 하나로 좁힙니다."];
    actions = [h("button", { class: "btn btn-primary btn-lg", onclick: start }, "토너먼트 시작")];
  }
  const friend = sessionStorage.getItem(FRIEND(prompt));
  return h("section", { class: "gate", "aria-labelledby": "gate-h" },
    h("h1", { id: "gate-h" }, `${promptName(prompt)}, 어느 결과가 가장 좋나요?`),
    h("p", { class: "gate-task" }, p?.title ?? ""),
    friend && runById(friend) ? h("p", { class: "friend" }, "공유받은 링크로 왔어요. 직접 우승작을 고르면, 보낸 사람이 고른 결과를 알려 드립니다.") : null,
    h("p", { class: "gate-lead" }, lead),
    h("ul", { class: "gate-rules" },
      h("li", {}, "한 판에 최대 4개를 보여 줍니다. 넷이 남으면 1:1로 겨룹니다."),
      h("li", {}, `누가 만들었는지${rubricFor() ? "와 평가 점수" : ""}는 숨깁니다. 진 결과만 바로 공개합니다.`),
      h("li", {}, "직전 선택은 되돌릴 수 있습니다. 무승부는 없습니다.")),
    h("div", { class: "gate-actions" }, actions, h("button", { class: "btn btn-ghost btn-lg", onclick: () => setView("gallery") }, "건너뛰고 결과 보기")),
    h("p", { class: "fine" }, sharing() ? "후보는 위 필터에 보이는 성공한 결과입니다. 진행은 이 브라우저에 남고, 우승작과 좋아요는 로그인 없이 익명으로 모아 다른 사람의 선택과 함께 보여 줍니다." : "후보는 위 필터에 보이는 성공한 결과입니다. 고른 결과와 좋아요는 이 브라우저에 남습니다."),
    h("ul", { class: "gate-field", "aria-label": `후보 ${n}개 미리보기` }, candidates().map((id) => h("li", {}, h("img", { src: thumbUrl(runById(id)), alt: "", loading: "lazy" })))));
}
export function renderTournament(v) {
  if (S.champ) { sessionStorage.setItem(FRIEND(S.prompt), S.champ); S.champ = null; }
  if (G && G.prompt !== S.prompt) G = null;
  if (!G && tourRecord(S.prompt).game?.champion && !newcomers(S.prompt).length) G = resumeGame(S.prompt);
  if (!G || (!G.champion && !match(G))) { G = null; v.append(gate()); return; }
  if (G.champion) { v.append(...champion()); return; }
  v.append(...bracket().filter(Boolean), stage(), fallen());
}
/** Leave the game shown (not deleted): the gate offers to resume it. */
export function leaveGame() { G = null; }
/** Drawing the view again is safe unless live pages are open in a game: it would reload them. */
export const redrawSafe = () => !(G && G.prompt === S.prompt && !G.champion && match(G));
