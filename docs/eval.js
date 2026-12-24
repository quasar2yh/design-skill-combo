// How a run's evaluation becomes scores. Shared by the gallery and the scripts (no DOM, no Node APIs).
// A rubric comes from evals/rubrics.json (copied into results/index.json by build-site), an evaluation from a run's
// eval.json, checks from its meta.json.

export const rubricOf = (rubrics, prompt) => rubrics.find((r) => r.prompts.includes(prompt)) ?? null;
export const keyCriterion = (rubric) => rubric.criteria.find((c) => c.id === rubric.key);
export const roundHalf = (x) => Math.round(x * 2) / 2;

/**
 * 기술 완성도 from the automatic checks, 1–5. Text cut off or reachable only by scrolling sideways, a page wider than
 * the screen, and JS errors on load, on a click or while stepping through a deck cost points; a rubric with `phone`
 * also counts the 390px page. In a deck, `clipped` is text cut off on any slide.
 */
export function techScore(c, criterion = {}) {
  if (!c) return null;
  let s = 5;
  if (c.overflowX > 4) s -= 1;
  if (c.clipped > 0) s -= c.clipped > 10 ? 1.5 : 0.5;
  if (c.scrollX > 0) s -= c.scrollX > 20 ? 1 : 0.5;
  if (c.jsErrors?.length || c.clicks?.errorCount || c.deck?.errorCount) s -= 1.5;
  if (criterion.phone && (c.phone?.overflowX > 4 || c.phone?.offscreen > 0)) s -= 0.5;
  return Math.max(1, s);
}

/** Criterion scores and the 100-point overall score of one run, or null while it waits for an evaluation. */
export function runScores(rubric, evaluation, checks) {
  if (!rubric || !evaluation?.scores) return null;
  const crit = {};
  for (const c of rubric.criteria) {
    const v = c.auto ? techScore(checks, c) : evaluation.scores[c.id]?.score;
    if (typeof v !== "number") return null;
    crit[c.id] = v;
  }
  return { crit, score: overall(rubric, crit) };
}

export const overall = (rubric, crit) => Math.round(rubric.criteria.reduce((a, c) => a + (c.weight * crit[c.id]) / 5, 0) * 10) / 10;
