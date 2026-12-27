// The shell of a medium page (docs/web/, docs/slides/): the strip, the prompt sidebar, filters, the info panel and the
// compare tray around the views of gallery.js, eval-view.js and tournament.js. Each page calls start() with its medium.
import * as G from "./gallery.js";
import { MODE_NAMES } from "./eval.js";
import { renderEval } from "./eval-view.js";
import { renderTournament, inGame, redrawSafe } from "./tournament.js";
import { loadVotes, refreshLikes } from "./votes.js";
import { footLinks, loadError, mediaCounts, mediumById, pageFor, shortLabel, stripBar } from "./media.js";
const { h, $, S } = G;
const ROOT = "../";

export function start(medium) {
  const M = mediumById(medium);
  let infoOpen = localStorage.getItem("dsb-info") !== "0" && innerWidth > 1200;
  let infoCmp = false; // wide views (compare, 평가, 토너먼트) start without the panel; it opens there only on request
  const wideView = () => S.view !== "gallery";
  const infoShown = () => (wideView() ? infoCmp : infoOpen);
  let lastMsg = "";
  let fOpen = false; // phones fold the filter rows behind one button

  const say = (m) => { lastMsg = m; };
  // Phones show the sidebar as a drawer under the strip; it closes on a prompt, its 닫기 button or Escape.
  const openSide = (o) => { $("#side").classList.toggle("open", o); $("#menuBtn").setAttribute("aria-expanded", o); };
  // FSS and step-prompt runs belong to a detailed prompt: they get entries of their own under it.
  const modeItems = (p) => {
    const modes = G.promptModes(p.id);
    return modes.length ? h("ul", { class: "nav-sub", "aria-label": `${p.name} 방식` }, modes.map((m) => h("li", {},
      h("button", { class: "nav-item", "aria-pressed": m.on, onclick: () => { lastMsg = ""; openSide(false); G.setPrompt(p.id, m.v); } },
        m.name, h("span", { class: "n", "aria-label": `${m.count}개 결과` }, m.count))))) : null;
  };
  function navigation() {
    $("#nav").replaceChildren(...G.categories().map((c) => h("div", { class: "nav-group" },
      h("h2", { id: "g-" + c.id }, shortLabel(c.label, medium)),
      h("ul", { "aria-labelledby": "g-" + c.id }, c.prompts.map((p) => h("li", {},
        h("button", { class: "nav-item", "aria-current": p.id === S.prompt ? "page" : null, onclick: () => { lastMsg = ""; openSide(false); G.setPrompt(p.id); } },
          p.name, h("span", { class: "n", "aria-label": `${p.count}개 결과` }, p.count)),
        modeItems(p)))))));
    const cat = G.categoryOf();
    $("#crumbs").replaceChildren(h("span", { class: "cat" }, cat && shortLabel(cat.label, medium)), h("span", { class: "sep", "aria-hidden": "true" }, "›"), h("strong", {}, G.promptName(S.prompt)));
    document.title = `${G.promptName(S.prompt)} · ${G.views().find((v) => v.id === S.view).label} — ${M.label} · Design Skill Combo`;
    $("#tabs").replaceChildren(...G.views().map((v) => h("button", { class: "tab", role: "tab", "aria-selected": v.id === S.view, onclick: () => G.setView(v.id) },
      v.label, v.id === "compare" && S.sel.length ? h("span", { class: "badge", "aria-label": `${S.sel.length}개 담김` }, S.sel.length) : null)));
  }

  function filters() {
    const box = $("#filters");
    // Compare picks its own runs; a tournament keeps the candidates it started with; a whole category ignores filters.
    box.hidden = S.view === "compare" || (S.view === "tournament" && inGame()) || (S.view === "eval" && S.scope === "category");
    if (box.hidden) return;
    const preset = G.activePreset();
    const chip = (attrs, label, count) => h("button", { class: "fchip", ...attrs }, h("span", { class: "box", "aria-hidden": "true" }, attrs.role === "checkbox" ? "✓" : ""), label, count != null ? h("span", { class: "c" }, count) : null);
    const rows = [h("div", { class: "frow", role: "radiogroup", "aria-label": "비교 축" }, h("span", { class: "lab" }, "비교 축"),
      G.usefulPresets().map((k) => chip({ role: "radio", "aria-checked": preset === k, title: G.PRESETS[k].hint, onclick: () => { say(`‘${G.presetName(k)}’로 바꿈`); G.applyPreset(k); } }, G.presetName(k))),
      preset ? null : h("span", { class: "fchip custom", role: "radio", "aria-checked": "true", "aria-disabled": "true" }, h("span", { class: "box", "aria-hidden": "true" }), "직접 고름"))];
    for (const row of G.filterRows()) rows.push(h("div", { class: "frow", role: "group", "aria-label": row.label }, h("span", { class: "lab" }, row.label),
      row.items.map((it) => chip({ role: "checkbox", "aria-checked": it.on, title: it.on ? "누르면 숨김" : "누르면 다시 표시",
        onclick: () => { say(`‘${it.name}’ ${it.on ? "숨김" : "다시 표시"}`); if (!G.toggleFilter(row.key, it.v)) { say(`${row.label}은 하나 이상 남겨야 합니다`); G.render(); } } }, it.name, it.count)),
      row.all ? null : h("button", { class: "link-btn", onclick: () => { say(`${row.label} 모두 표시`); G.resetFilter(row.key); } }, "모두 표시")));
    const total = G.promptRuns().length, shown = G.visibleRuns().length;
    const off = G.filterSummary();
    rows.push(h("div", { class: "status", role: "status" },
      h("span", {}, h("b", {}, shown), ` / ${total}개 표시`),
      off.length ? h("span", { class: "off" }, "· 숨김: " + off.map((o) => `${o.label} ${o.hidden.join(", ")}`).join(" · ")) : h("span", {}, "· 숨긴 것 없음"),
      off.length ? h("button", { class: "link-btn", onclick: () => { say("필터를 모두 해제함"); G.resetFilters(); } }, "필터 모두 해제") : null,
      lastMsg ? h("span", { class: "msg" }, "— " + lastMsg) : null,
      h("button", { class: "btn btn-sm f-more", "aria-expanded": fOpen, "aria-controls": "filters", onclick: () => { fOpen = !fOpen; filters(); } }, fOpen ? "필터 접기" : "필터 펼치기")));
    box.classList.toggle("open", fOpen);
    box.replaceChildren(...rows);
  }

  function info() {
    const p = G.promptOf();
    const open = infoShown();
    $("#content").classList.toggle("with-info", open);
    $("#info").hidden = !open;
    $("#infoBtn").setAttribute("aria-expanded", open);
    $("#infoBtn").textContent = open ? "프롬프트·노트 닫기" : "프롬프트·노트 보기";
    $("#infoBtn").classList.toggle("is-on", open);
    // replaceChildren writes a null as the text "null": leave the missing parts out.
    $("#infoIn").replaceChildren(...[h("h2", {}, "프롬프트"), h("p", { class: "prompt" }, p?.text ?? ""), ...G.fssPanel(p),
      p?.notes ? h("h2", {}, "관찰 노트") : null, p?.notes ? h("div", { class: "md", html: G.miniMarkdown(p.notes) }) : null].filter(Boolean));
  }

  function card(r) {
    const thumb = G.thumbUrl(r);
    const selNo = S.sel.indexOf(r.id) + 1;
    return h("article", { class: "card" + (selNo ? " is-sel" : "") },
      h("button", { class: "thumb", style: thumb ? `background-image:url("${thumb}")` : null, "aria-label": `${G.runLabel(r)} 자세히 보기`, onclick: () => G.openDetail(r.id) },
        r.mode === "basic" ? null : h("span", { class: `mode-no is-${r.mode}`, "aria-hidden": "true" }, MODE_NAMES[r.mode]),
        selNo ? h("span", { class: "sel-no", "aria-hidden": "true" }, selNo) : null,
        r.status !== "ok" ? h("span", { class: "st" }, G.statusLabel(r)) : null),
      h("div", { class: "card-body" },
        h("h3", {}, G.skillLabel(r)),
        h("p", { class: "sub" }, G.runMeta(r)),
        h("div", { class: "pills" }, G.modeTag(r, "pill"), G.skillTags(r, "pill"), G.scoreTag(r, "pill"), G.checkTag(r, "pill")),
        h("div", { class: "nums" },
          h("span", {}, h("b", {}, G.fmtTime(r.durationMs ?? r.wallMs)), "시간"),
          h("span", {}, h("b", {}, G.fmtCost(r.costUsd)), "비용"),
          h("span", {}, h("b", {}, r.numTurns ?? "–"), "턴")),
        h("div", { class: "card-actions" },
          h("button", { class: "btn btn-sm", onclick: () => G.openDetail(r.id) }, "자세히"),
          G.pageUrl(r) ? h("a", { class: "btn btn-sm", href: G.pageUrl(r), target: "_blank", rel: "noopener" }, "새 탭") : null,
          h("button", { class: "btn btn-sm grow" + (selNo ? " is-on" : ""), "aria-pressed": !!selNo, disabled: !selNo && S.sel.length >= G.MAX_SEL,
            onclick: () => G.toggleSel(r.id) }, selNo ? `✓ 비교 ${selNo}번에 담김` : S.sel.length >= G.MAX_SEL ? "4개까지 담김" : "비교 담기"))));
  }

  function tray() {
    const t = $("#tray");
    t.hidden = !S.sel.length || S.view === "compare" || S.view === "tournament";
    if (t.hidden) return;
    t.replaceChildren(h("span", { class: "lab" }, "비교에 담음 ", h("b", {}, `${S.sel.length}/${G.MAX_SEL}`)),
      h("ul", {}, G.selRuns().map((r, i) => h("li", {}, G.thumbUrl(r) ? h("img", { src: G.thumbUrl(r), alt: "" }) : null, h("span", { class: "no" }, i + 1), G.runTitle(r),
        h("button", { "aria-label": `${G.runTitle(r)} 빼기`, onclick: () => G.toggleSel(r.id) }, "×")))),
      h("button", { class: "btn btn-sm btn-ghost", onclick: G.clearSel }, "비우기"),
      h("button", { class: "btn btn-sm btn-primary", onclick: () => G.setView("compare") }, "나란히 비교 →"));
  }

  G.onRender(() => {
    navigation(); filters(); info(); tray();
    const v = $("#view"); v.replaceChildren();
    if (S.view === "gallery") {
      const rs = G.sortRuns(G.visibleRuns());
      v.append(rs.length ? h("div", { class: "grid" }, rs.map(card)) : h("div", { class: "empty" }, "조건에 맞는 결과가 없습니다. ", h("button", { class: "link-btn", onclick: G.resetFilters }, "필터 모두 해제")));
    } else if (S.view === "compare") G.renderCompare(v);
    else if (S.view === "eval") renderEval(v);
    else renderTournament(v);
  });

  $("#infoBtn").addEventListener("click", () => {
    if (wideView()) infoCmp = !infoCmp;
    else { infoOpen = !infoOpen; localStorage.setItem("dsb-info", infoOpen ? "1" : "0"); }
    info();
  });
  $("#menuBtn").addEventListener("click", () => openSide(!$("#side").classList.contains("open")));
  $("#side").addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#side").classList.contains("open")) { openSide(false); $("#menuBtn").focus(); } });
  // VS Code Live Server and Live Preview add a script to every page they serve. Live Server puts it before the first
  // closing body tag, which in many slide decks sits inside a script (a presenter window's HTML), so those decks stop
  // working. Keep that tag out of the pages' scripts, or the gallery breaks the same way.
  if ([...document.scripts].some((s) => s.type !== "module" && /LiveServer|live-server|livepreview/i.test(s.src + s.textContent))) {
    document.body.prepend(h("div", { class: "serve-warn", role: "alert" },
      "VS Code Live Server나 Live Preview로 열었습니다. 이 확장이 모든 HTML에 스크립트를 끼워 넣어 슬라이드 결과 상당수가 동작하지 않습니다. 터미널에서 ",
      h("code", {}, "npm run serve"), "를 실행하고 ", h("code", {}, "http://127.0.0.1:4173/"), "을 여세요."));
  }
  // The strip shows at once; its counts and the GitHub link arrive with the index.
  $("#strip").replaceChildren(...stripBar({ current: medium, root: ROOT }));
  // A link to another medium's prompt (an old gallery link, or one pasted into this page's address) goes to that page.
  const leave = (prompt) => { const to = pageFor(G.ALL, prompt, medium, ROOT); if (to) location.replace(to + location.hash); return !!to; };
  G.load(ROOT, medium, leave).then((shown) => {
    if (!shown) return;
    const d = G.DATA;
    $("#strip").replaceChildren(...stripBar({ current: medium, root: ROOT, counts: mediaCounts(G.ALL), repoUrl: d.repoUrl }));
    $("#sideHead").replaceChildren(h("div", {}, h("h1", {}, M.label), h("p", {}, `프롬프트 ${d.prompts.length}개 · 실행 ${G.RUNS.length}개`)),
      h("button", { class: "btn btn-sm side-close", "aria-controls": "side", onclick: () => { openSide(false); $("#menuBtn").focus(); } }, "닫기"));
    $("#foot").replaceChildren(h("a", { href: ROOT }, "← 매체 고르기"), ...footLinks(d.repoUrl),
      h("span", { class: "fine" }, `갱신 ${new Date(d.generatedAt).toLocaleDateString("ko-KR")}`));
    G.render();
    // Everyone's likes and champions arrive later; live pages in a game stay put and only the like counts change.
    loadVotes().then((ok) => { if (!ok) return; if (S.view === "eval" || (S.view === "tournament" && redrawSafe())) G.render(); else refreshLikes(); });
  }).catch((e) => { $("#view").append(loadError(e)); });
}
