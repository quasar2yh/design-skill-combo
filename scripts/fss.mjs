// FSS (full skill stack, GLOSSARY.md): after the prompt, one message per sub-skill of the variant's skill pack, all in
// one conversation. This file turns prompts/fss/ into those messages; run.mjs sends them and build-site.mjs shows them.
//
//   prompts/fss/frame.json       the text every step shares
//   prompts/fss/<variant>.json   first: the skill the prompt itself is sent with; media: where the pack is used;
//                                steps: skill (or ref, a file of the first skill), focus, detail, and optionally
//                                media / only, the media and prompt families the step is for
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PLUGIN_DIR, PROMPT_DIR, mediumOf } from "./lib.mjs";

/** basic: the prompt alone. fss: the prompt, then one message per sub-skill. steps: the same messages without any skill, to tell the skills' part from the extra rounds'. */
export const MODES = ["basic", "fss", "steps"];
/** Every mode but basic belongs to the detailed prompts: its messages spell the work out, so it is compared with the detailed request. */
export const modesOf = (prompt) => (prompt.endsWith("-full") ? MODES : ["basic"]);
const DIR = join(PROMPT_DIR, "fss");
const read = (name) => JSON.parse(readFileSync(join(DIR, `${name}.json`), "utf8"));

/** The skill a variant's FSS run sends the prompt with. */
export const fssFirst = (variant) => read(variant).first;
/** The variants that have FSS steps. */
export const fssVariants = () => readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "frame.json").map((f) => f.slice(0, -5));
export const hasFssSteps = (variant) => fssVariants().includes(variant);

/** `scene-dragon` for scene-dragon-full. */
const family = (prompt) => prompt.replace(/-full$/, "");

/** Every step of a variant in a medium, with `only` where a step is for some prompts, and the text it sends. Null when the pack is not used there. */
export function fssSteps(variant, medium, { skills = true } = {}) {
  const pack = read(variant);
  if (!pack.media.includes(medium)) return null;
  const frame = read("frame");
  const say = (v) => (typeof v === "string" ? v : v[medium]);
  return pack.steps.filter((s) => !s.media || s.media.includes(medium)).map((s) => {
    const focus = say(s.focus), detail = say(s.detail);
    if (!focus || !detail) throw new Error(`prompts/fss/${variant}.json: "${s.skill ?? s.ref}" has no text for ${medium}`);
    const how = !skills ? "" : s.ref ? frame.reference.replace("{skill}", () => pack.first).replace("{ref}", () => s.ref) : frame.skill;
    const parts = { focus, detail, how };
    return { skill: s.skill ?? null, ref: s.ref ?? null, focus, only: s.only ?? null, text: frame.text.replace(/\{(\w+)\}/g, (_, k) => parts[k]) };
  });
}

/** The steps one prompt gets. */
export const stepsFor = (steps, prompt) => steps.filter((s) => !s.only || s.only.includes(family(prompt)));

/**
 * The messages of one run, in order: `text` is what the message asks for, `skill` (`<plugin>:<skill>`) what it is sent
 * with. A basic run has one message.
 */
export function messagesOf(cell, promptText, config, rubrics) {
  const variant = config.variants[cell.variant];
  const prompt = { skill: variant.invoke ?? null, ref: null, focus: null, args: variant.invokeArgs ?? null, text: promptText };
  if (cell.mode === "basic") return [prompt];
  const pack = cell.mode === "fss" ? cell.variant : cell.stepsOf;
  const medium = mediumOf(rubrics, cell.prompt);
  const steps = fssSteps(pack, medium, { skills: cell.mode === "fss" });
  if (!steps) throw new Error(`"${pack}" has no FSS steps for ${medium} (prompt "${cell.prompt}")`);
  const plain = ({ ref, focus, text }) => ({ skill: null, ref, focus, args: null, text });
  if (cell.mode === "steps") return [{ ...prompt, skill: null, args: null }, ...stepsFor(steps, cell.prompt).map((s) => ({ ...plain(s), ref: null }))];
  const [id] = variant.plugins;
  const full = (skill) => {
    if (existsSync(join(PLUGIN_DIR, id, "skills")) && !existsSync(join(PLUGIN_DIR, id, "skills", skill, "SKILL.md"))) throw new Error(`prompts/fss/${pack}.json names "${skill}", which ${id} does not have`);
    return `${config.skills[id].pluginName}:${skill}`;
  };
  return [{ ...prompt, skill: full(fssFirst(pack)), args: null }, ...stepsFor(steps, cell.prompt).map((s) => ({ ...plain(s), skill: s.skill && full(s.skill) }))];
}
