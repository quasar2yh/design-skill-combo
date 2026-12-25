// The media of the gallery (docs/adr/0004). The start page (docs/index.html) has a card for each medium, each medium
// has a page of its own (docs/<id>/), and every page carries the medium strip: the brand leads to the start page and
// each medium has a tab. scripts/build-site.mjs gives each prompt its medium in results/index.json.
import { h } from "./gallery.js";

// `short` is the name the strip uses on phones, where five tabs share 390px. `sample` is the prompt whose best runs fill
// the medium's card on the start page; `how` says what its page adds. An entry here needs its page (docs/<id>/) and a
// rubric with that `medium` in evals/rubrics.json (docs/adr/0008).
export const MEDIA = [
  { id: "web", label: "웹 페이지", short: "웹", sample: "landing",
    how: "나란히 비교에서 한 칸을 스크롤하면 다른 칸도 같은 위치로 따라갑니다." },
  { id: "slides", label: "슬라이드", sample: "slides-earnings-full",
    how: "자세히 보기에서 ← → 키로 넘기고, 장마다 찍은 이미지를 한 줄로 봅니다." },
  { id: "games", label: "게임", sample: "game-runner-brief",
    how: "자세히 보기에서 실제 게임을 열어 직접 해 봅니다. 모든 게임에 같은 입력을 넣으며 찍은 화면도 함께 봅니다." },
  { id: "scenes", label: "애니메이션 장면", short: "장면", sample: "scene-dragon-brief",
    how: "20초짜리 3D 장면이 바로 재생됩니다. 정해진 시각에 찍은 화면 8장으로도 견줍니다." },
];
/** The medium with this id, or undefined when the gallery has no page for it (yet). */
export const mediumById = (id) => MEDIA.find((m) => m.id === id);
/** The address of a medium's page; `root` leads from the current page to docs/ ("" on the start page, "../" below). */
export const mediumHref = (id, root = "") => `${root}${id}/`;
export const promptsOf = (data, medium) => data.prompts.filter((p) => p.medium === medium);
/**
 * Where an address naming `prompt` belongs when that is not this page (`here`: this page's medium, null on the start
 * page): the page of the prompt's medium, or null. A prompt whose medium has no page yet stays where it is, so a
 * medium that build-site knows before MEDIA does cannot send a page round in a loop.
 */
export function pageFor(data, prompt, here, root = "") {
  const m = data.prompts.find((p) => p.id === prompt)?.medium;
  return m && m !== here && mediumById(m) ? mediumHref(m, root) : null;
}
/** Prompts and runs of each medium, from the whole index. */
export function mediaCounts(data) {
  return Object.fromEntries(MEDIA.map((m) => {
    const ids = new Set(promptsOf(data, m.id).map((p) => p.id));
    return [m.id, { prompts: ids.size, runs: data.runs.filter((r) => ids.has(r.prompt)).length }];
  }));
}
/** The footer links every gallery page shares. */
export const footLinks = (repoUrl) => repoUrl ? [
  h("a", { href: repoUrl, target: "_blank", rel: "noopener" }, "GitHub 저장소"),
  h("a", { href: repoUrl + "#readme", target: "_blank", rel: "noopener" }, "직접 돌려보기")] : [];
export const loadError = (e) => h("div", { class: "empty" }, "results/index.json을 불러오지 못했습니다. 로컬에서는 npm run serve로 여세요. " + e);
/** A rubric label without the medium's name in front ("슬라이드 · 교육" on the slide page reads "교육"). */
export const shortLabel = (label, medium) => { const pre = `${mediumById(medium).label} · `; return label.startsWith(pre) ? label.slice(pre.length) : label; };

const MARK = () => h("span", { class: "mark", "aria-hidden": "true", html: `<svg viewBox="0 0 20 20" width="20" height="20"><rect x="1" y="7" width="11" height="11" rx="2.5" fill="currentColor" opacity=".38"/><rect x="5" y="4" width="11" height="11" rx="2.5" fill="currentColor" opacity=".66"/><rect x="9" y="1" width="10" height="10" rx="2.5" fill="#7fc4a6"/></svg>` });

/** The strip's children. `current` is a medium id, or "start" on the start page; counts come once the index has loaded. */
export function stripBar({ current, root = "", counts = null, repoUrl = null }) {
  return [
    h("a", { class: "strip-brand", href: root || "./", "aria-label": "Design Skill Combo 시작 페이지", "aria-current": current === "start" ? "page" : null },
      MARK(), h("span", { class: "name", "aria-hidden": "true" }, "Design Skill Combo")),
    h("nav", { class: "media", "aria-label": "매체" }, MEDIA.map((m) => h("a", { href: mediumHref(m.id, root), "aria-label": counts ? `${m.label}, 실행 ${counts[m.id].runs}개` : m.label, "aria-current": m.id === current ? "page" : null },
      h("span", { class: "full" }, m.label), h("span", { class: "short", "aria-hidden": "true" }, m.short ?? m.label), counts ? h("span", { class: "n" }, counts[m.id].runs) : null))),
    h("div", { class: "strip-right" }, h("span", {}, "같은 프롬프트 · 다른 스킬·모델·effort"),
      repoUrl ? h("a", { href: repoUrl, target: "_blank", rel: "noopener" }, "GitHub") : null),
  ];
}
