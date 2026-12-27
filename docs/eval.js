// How a run's evaluation becomes scores, and what else the gallery and the scripts both work out from a run (no DOM,
// no Node APIs).
// A rubric comes from evals/rubrics.json (copied into results/index.json by build-site), an evaluation from a run's
// eval.json, checks from its meta.json.

/** The entries of evals/rubrics.json that are scored: games and animation scenes have only a category, without criteria (docs/adr/0009). */
export const scoredRubrics = (rubrics) => rubrics.filter((r) => r.criteria);
/** The rubric a prompt is scored by, or null when it is not scored. */
export const rubricOf = (rubrics, prompt) => scoredRubrics(rubrics).find((r) => r.prompts.includes(prompt)) ?? null;
export const keyCriterion = (rubric) => rubric.criteria.find((c) => c.id === rubric.key);
/** A run that had skills and was not told to use one: the model picks. */
export const picksSkill = (variants, r) => !r.invoke && Boolean(variants[r.variant]?.plugins?.length);
/** How a run was asked (scripts/fss.mjs): the prompt alone, then one message per sub-skill, or those messages without a skill. */
export const MODE_NAMES = { basic: "기본", fss: "FSS", steps: "단계 프롬프트" };
/** A run's mode for its label, with the pack a step-prompt run took its messages from. "" for a basic run. */
export const modeName = (r) => (r.mode === "steps" ? `${MODE_NAMES.steps} (${r.stepsOf})` : r.mode === "fss" ? MODE_NAMES.fss : "");
/** A run's skill setup by name. A variant's label says how a basic run calls the pack; an FSS run calls all of it. */
export const setupName = (variants, r) => (r.mode === "fss" ? r.variant : variants[r.variant]?.label ?? r.variant);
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
