// How a run's evaluation becomes scores, and what else the gallery and the scripts both work out from a run (no DOM,
// no Node APIs).
// A rubric comes from evals/rubrics.json (copied into results/index.json by build-site), an evaluation from a run's
// eval.json, checks from its meta.json.

export const rubricOf = (rubrics, prompt) => rubrics.find((r) => r.prompts.includes(prompt)) ?? null;
export const keyCriterion = (rubric) => rubric.criteria.find((c) => c.id === rubric.key);
/** A run that had skills and was not told to use one: the model picks. */
export const picksSkill = (variants, r) => !r.invoke && Boolean(variants[r.variant]?.plugins?.length);
export const roundHalf = (x) => Math.round(x * 2) / 2;

/**
 * 기술 완성도 from the automatic checks, 1–5. Text cut off or reachable only by scrolling sideways, a page wider than
 * the screen, and JS errors on load, on a click or while stepping through a deck cost points; a rubric with `phone`
 * also counts the 390px page. In a deck, `clipped` is text cut off on any slide.
 */
export function techScore(c, criterion = {}) {
  if (!c) return null;
  if (c.stage) return stageScore(c.stage);
  let s = 5;
  if (c.overflowX > 4) s -= 1;
  if (c.clipped > 0) s -= c.clipped > 10 ? 1.5 : 0.5;
  if (c.scrollX > 0) s -= c.scrollX > 20 ? 1 : 0.5;
  if (c.jsErrors?.length || c.clicks?.errorCount || c.deck?.errorCount) s -= 1.5;
  if (criterion.phone && (c.phone?.overflowX > 4 || c.phone?.offscreen > 0)) s -= 0.5;
  return Math.max(1, s);
}

/**
 * 기술 완성도 of a game or an animation scene, 1–5: a low frame rate, errors and blank frames cost points, and so does a
 * scene that does not play by itself or does not come back to its beginning after 20 seconds.
 */
function stageScore(s) {
  let v = 5;
  if (s.fps == null) v -= 1;
  else if (s.fps < 50) v -= s.fps < 20 ? 2 : s.fps < 35 ? 1 : 0.5;
  if (s.errorCount) v -= 1.5;
  if (s.blank > 1) v -= s.blank > s.frames.length / 2 ? 3 : 0.5; // one may be a cut through black
  if (s.autoplay === false) v -= 2;
  if (s.loop === false) v -= 1;
  return Math.max(1, v);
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
