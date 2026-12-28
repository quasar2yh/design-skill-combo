// Step through a slide deck with the keyboard, as a presenter would, for prompts whose rubric has `deck: true`.
// shots.mjs takes an image of every step and check.mjs measures every slide; both open the deck at 1280×720 (16:9).
//
// A step is a key press that changed the screen. It stays on the same slide when the slide number on screen stays
// the same or, with no number, when everything visible before is still visible (something was added, as an in-slide
// animation does). Otherwise it starts the next slide. A slide may go back to a screen it already showed (a part
// enlarged and put back); only when the next press then repeats what came after that screen is it going round. The
// walk ends when a press changes nothing (tried twice), when the deck wraps back to its first screen, when a slide
// goes round, or after MAX_STEPS. The first key that changes the screen is used: ArrowRight, ArrowDown, PageDown, then
// Space. Each press also records the motion it set off (entryMotion), which tells a slide whose parts come in one
// after another on their own from one that appears at once.

export const DECK_VIEWPORT = { width: 1280, height: 720 };
/** How many steps shots.mjs puts on the sheet of every step (about 2,300px tall, which the judge reads in one image). */
export const STEPS_ON_SHEET = 40;
const KEYS = ["ArrowRight", "ArrowDown", "PageDown", "Space"];
const MAX_STEPS = 60;
const WAIT = 800;

/**
 * Wait, then wait for transitions that end (not looping animations), at most 10s more. Some decks stagger a slide's
 * parts on their own by several seconds (one waits 4.5s before its last part and takes 1s to show it): a shorter
 * cap captured them half-shown and the evaluation read them as missing.
 */
async function settle(page, wait) {
  await page.waitForTimeout(wait);
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations()
      .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity)
      .map((a) => a.finished.catch(() => {}))),
    new Promise((r) => setTimeout(r, 10_000)),
  ])).catch(() => {});
}

// Runs in the page: what is on screen now.
function deckState() {
  const vw = innerWidth, vh = innerHeight;
  const seen = new Map();
  const shown = (el) => {
    if (seen.has(el)) return seen.get(el);
    const cs = getComputedStyle(el);
    let ok = !(cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.1);
    if (ok && el.parentElement && el.parentElement !== document.documentElement) ok = shown(el.parentElement);
    seen.set(el, ok);
    return ok;
  };
  // The boxes that can clip an element, itself first: an absolute or fixed element is not clipped by the boxes between
  // it and the box it is placed in, and `display: contents` has no box.
  const holdsFixed = (cs) => [cs.transform, cs.translate, cs.rotate, cs.scale, cs.perspective, cs.filter, cs.backdropFilter].some((v) => v && v !== "none")
    || /paint|layout|strict|content/.test(cs.contain) || /transform|translate|rotate|scale|perspective|filter/.test(cs.willChange);
  const clippers = (el) => {
    const out = [];
    let placed = null;
    for (let x = el; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
      const cs = getComputedStyle(x);
      if (cs.display === "contents") continue;
      if (placed && !(holdsFixed(cs) || (placed === "absolute" && cs.position !== "static"))) continue;
      out.push({ x, cs });
      placed = /^(absolute|fixed)$/.test(cs.position) ? cs.position : null;
    }
    return out;
  };
  const inView = (b) => b.width > 0 && b.height > 0 && b.right > 0 && b.bottom > 0 && b.left < vw && b.top < vh;
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK|META|TITLE|DESC)$/i;

  // Visible elements by their place in the document, and their classes (a highlight step often only toggles a class).
  const vis = [];
  const cls = [];
  const all = document.body ? document.body.getElementsByTagName("*") : [];
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (SKIP.test(el.tagName) || !inView(el.getBoundingClientRect()) || !shown(el)) continue;
    vis.push(i);
    cls.push(el.getAttribute("class") ?? "");
  }

  // Visible text, and text cut off by the screen edge or by a box that hides its overflow. Each line box is kept to
  // measure text size (a box under 12px tall is about a font under 10px) and text boxes that overlap.
  const texts = [];
  const cut = [];
  const boxes = [];
  const walker = document.createTreeWalker(document.body ?? document.documentElement, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.replace(/\s+/g, " ").trim();
    const el = n.parentElement;
    if (!t || !el || SKIP.test(el.tagName) || !shown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const b = el.closest("text") ? el.getBoundingClientRect() : range.getBoundingClientRect();
    if (!inView(b)) continue;
    // A box that clips its overflow along an axis where it has at most 1px inside its borders (a speaker-notes drawer
    // folded to height 0, perhaps with a border line still showing, or a 1px caption for screen readers) shows none of
    // its text: that text is hidden, not cut off, and it is left out of the visible text too. Only HTML boxes are
    // measured this way: inline boxes and the parts of an SVG (which clip by default) report no inner size. Text past a
    // box that scrolls along that axis is not cut off.
    let isCut = b.right > vw + 2 || b.bottom > vh + 2 || b.left < -2 || b.top < -2;
    let folded = false;
    for (const { x, cs } of clippers(el)) {
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      if (x instanceof HTMLElement && cs.display !== "inline"
        && ((cs.overflowX !== "visible" && x.clientWidth <= 1) || (cs.overflowY !== "visible" && x.clientHeight <= 1))) { folded = true; break; }
      const xb = x.getBoundingClientRect();
      if (/hidden|clip/.test(cs.overflowX)) isCut ||= b.right > xb.right + 2 || b.left < xb.left - 2;
      if (/hidden|clip/.test(cs.overflowY)) isCut ||= b.bottom > xb.bottom + 2 || b.top < xb.top - 2;
    }
    if (folded) continue;
    const lines = (el.closest("text") ? [b] : [...range.getClientRects()]).filter((r) => r.width > 1 && r.height > 1 && inView(r));
    for (const r of lines) boxes.push({ id: texts.length, x: r.left, y: r.top, w: r.width, h: r.height, chars: t.length / lines.length });
    texts.push(t.slice(0, 80));
    if (isCut) cut.push(t.slice(0, 40));
  }
  const chars = boxes.reduce((a, x) => a + x.chars, 0);
  const small = boxes.filter((x) => x.h < 12).reduce((a, x) => a + x.chars, 0);
  const hs = boxes.map((x) => x.h).sort((a, c) => a - c);
  let overlaps = 0;
  const few = boxes.slice(0, 1500);
  for (let i = 0; i < few.length; i++) for (let j = i + 1; j < few.length; j++) {
    const a = few[i], c = few[j];
    if (a.id === c.id) continue;
    const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
    if (ix > 0 && iy > 0 && ix * iy >= Math.min(a.w * a.h, c.w * c.h) / 3) overlaps++;
  }
  const type = { chars: Math.round(chars), small: Math.round(small), medianPx: hs.length ? Math.round(hs[hs.length >> 1] * 10) / 10 : null, overlaps };

  // The slide number, such as "3 / 7", "03 of 07", "◀ 02 / 07 ▶" or "2 / 7 · 단계 1/3". A bare "3/7" is preferred over
  // one with words around it.
  let counter = null;
  for (const strict of [true, false]) {
    for (const el of document.body?.querySelectorAll("*") ?? []) {
      if (el.childElementCount > 8 || SKIP.test(el.tagName)) continue;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!t || t.length > 24) continue;
      const m = (strict ? /^(\d{1,3})\s*(?:\/|／|of)\s*(\d{1,3})$/ : /^\D{0,6}?(\d{1,3})\s*(?:\/|／|of|\|)\s*(\d{1,3})(?:\D{0,3}|\s*[·•|—–-].*)$/).exec(t);
      if (!m || +m[2] < 2 || +m[1] > +m[2] || !inView(el.getBoundingClientRect()) || !shown(el)) continue;
      counter = { cur: +m[1], total: +m[2], text: t };
      break;
    }
    if (counter) break;
  }

  const de = document.documentElement;
  const sideways = ![document.body, de].some((e) => e && /hidden|clip/.test(getComputedStyle(e).overflowX));
  return {
    vis, cls: cls.join("|"), texts, cut, counter, type,
    scrollY: Math.round(scrollY), overflowX: sideways ? Math.max(0, de.scrollWidth - vw) : 0,
  };
}

// Runs in the page right after a key press: the animations and transitions that start within `ms`, sampled every
// 100ms. `starts` counts distinct start times (delay included, in 60ms bins), so a slide whose parts come in one after
// another on their own, with no key press per part, shows several. Looping animations are left out.
function entryMotion(ms) {
  const t0 = document.timeline.currentTime ?? 0;
  const starts = new Set();
  const targets = new Set();
  const sample = () => {
    const now = document.timeline.currentTime ?? 0;
    for (const a of document.getAnimations()) {
      const el = a.effect?.target;
      if (!(el instanceof Element) || a.effect.getComputedTiming().endTime === Infinity) continue;
      const begun = a.startTime ?? now;
      if (begun < t0 - 150) continue;
      starts.add(Math.round((begun + (a.effect.getTiming().delay || 0)) / 60));
      targets.add(el);
    }
  };
  sample();
  return new Promise((done) => {
    let n = 0;
    const id = setInterval(() => {
      sample();
      if (++n * 100 >= ms) { clearInterval(id); done({ starts: starts.size, targets: targets.size }); }
    }, 100);
  });
}

const isNumberish = (t) => /^[\d\s/|.:%·-]+$/.test(t);

function sameSlide(a, b) {
  if (a.counter && b.counter) return a.counter.cur === b.counter.cur;
  const bt = new Set(b.texts);
  if (!a.texts.filter((t) => !isNumberish(t)).every((t) => bt.has(t))) return false;
  const bv = new Set(b.vis);
  return a.vis.filter((i) => bv.has(i)).length >= a.vis.length * 0.95;
}

/**
 * Walk the deck on an opened page. onStep({ slide, step, state }) runs after each settled screen (slide and step count
 * from 0), so a caller can take a screenshot; it may run once more than there are steps, for a last screen that turns
 * out to repeat an earlier one. Returns the key used, the steps, and per slide its number of steps and its first and
 * last step. `ended` says why the walk stopped: "no-key" (no key changed the screen), "end" (a press changed nothing),
 * "wrap" (back to the first screen), "loop" (the last slide starts its steps over), "cycle" (another slide, or only
 * part of the last one, goes round, so the slides after it are not reached) or "max".
 */
export async function walkDeck(page, { onStep } = {}) {
  const read = () => page.evaluate(deckState);
  await settle(page, 1500);
  // A page that keeps changing by itself (a clock, a ticker, numbers counting up) is compared by what is visible only.
  const probe = await read();
  await page.waitForTimeout(WAIT);
  const first = await read();
  const full = (s) => `${s.vis.join(",")}#${s.cls}#${s.texts.join("\u0001")}#${s.scrollY}`;
  const drift = full(probe) !== full(first);
  const sig = drift ? (s) => `${s.vis.join(",")}#${s.scrollY}` : full;

  const steps = [];
  const add = async (state, stays = false) => {
    const prev = steps.at(-1);
    const slide = !prev ? 0 : stays || sameSlide(prev.state, state) ? prev.slide : prev.slide + 1;
    const entry = { slide, step: prev && slide === prev.slide ? prev.step + 1 : 0, state };
    steps.push(entry);
    await onStep?.(entry);
  };
  const press = async (key) => {
    await page.keyboard.press(key);
    const motion = await page.evaluate(entryMotion, WAIT).catch(() => null);
    await settle(page, 0);
    return { ...(await read()), motion };
  };

  await add(first);
  let key = null;
  for (const k of KEYS) {
    const s = await press(k);
    if (sig(s) !== sig(steps.at(-1).state)) { key = k; await add(s); break; }
  }
  let ended = key ? "max" : "no-key";
  let back = -1; // the earlier step of the same slide whose screen the last step went back to
  while (key && steps.length < MAX_STEPS) {
    let s = await press(key);
    if (sig(s) === sig(steps.at(-1).state)) {
      // Some decks ignore keys while a transition runs: wait and try once more.
      await page.waitForTimeout(1200);
      s = await press(key);
      if (sig(s) === sig(steps.at(-1).state)) { ended = "end"; break; }
    }
    if (back >= 0 && sig(s) === sig(steps[back + 1].state)) {
      const { step, state: { counter } } = steps[back];
      steps.pop();
      ended = step > 0 || (counter && counter.cur < counter.total) ? "cycle" : back === 0 ? "wrap" : "loop";
      break;
    }
    const { slide } = steps.at(-1);
    if (slide > 0 && sig(s) === sig(steps[0].state)) { ended = "wrap"; break; }
    back = steps.findLastIndex((e) => e.slide === slide && sig(e.state) === sig(s));
    await add(s, back >= 0);
  }

  const slides = [];
  for (const e of steps) {
    slides[e.slide] ??= { steps: 0, first: e, last: e };
    slides[e.slide].steps++;
    slides[e.slide].last = e;
  }
  return { key, arrowKeys: Boolean(key?.startsWith("Arrow")), drift, ended, steps, slides };
}

// Runs in the page: speaker notes kept in the page, as elements or as strings in an inline script (`notes: "…"`,
// `NOTES = ["…", …]`). An element counts by a name used for notes (reveal.js `<aside class="notes">` and the like), or
// because it is hidden and either has a class or id word that starts with "note" or "speaker" (so not a footnote or a
// keynote) or is one of several <aside> elements (one a slide). A heuristic: notes kept in a separate .js file are not seen.
export function findNotes() {
  const named = 'aside.notes, .notes, .speaker-notes, .speaker-note, .presenter-notes, aside[class*="note"], [class*="slide__note"], [class*="slide-note"], [class*="speaker-note"], [class*="speakerNote"], [class*="speaker_note"], [data-notes], [data-note], [data-speaker-notes]';
  const hidden = (e) => e.tagName === "TEMPLATE" || e.hidden || getComputedStyle(e).display === "none";
  const all = (sel) => [...document.querySelectorAll(sel)];
  const asides = all("aside").filter(hidden);
  const byWord = all("[class], [id]").filter((e) => /(^|\s)(note|speaker)/i.test(`${e.getAttribute("class") ?? ""} ${e.id}`) && hidden(e));
  const set = new Set([...all(named), ...byWord, ...(asides.length > 1 ? asides : [])]);
  const inside = (e) => { for (let x = e.parentElement; x; x = x.parentElement) if (set.has(x)) return true; return false; };
  const read = (e) => e.getAttribute("data-notes") || e.getAttribute("data-note") || e.getAttribute("data-speaker-notes") || (e.content ?? e).textContent || "";
  const found = [...new Set([...set].filter((e) => !inside(e)).map((e) => read(e).replace(/\s+/g, " ").trim()).filter((t) => t.length >= 8))];
  // The strings of the array or object that opens at src[i]. Brackets and quotes inside strings and comments do not count.
  const strings = (src, i) => {
    const out = [];
    for (let depth = 0; i < src.length; i++) {
      const c = src[i];
      if (c === "/" && /[/*]/.test(src[i + 1])) {
        const end = src[i + 1] === "/" ? src.indexOf("\n", i) : src.indexOf("*/", i + 2) + 1;
        if (end < 1) break;
        i = end;
      } else if (/["'`]/.test(c)) {
        let j = i + 1;
        while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1;
        out.push(src.slice(i + 1, j));
        i = j;
      } else if (/[[{(]/.test(c)) depth++;
      else if (/[\])}]/.test(c) && --depth === 0) break;
    }
    return out;
  };
  const script = new Set();
  for (const s of all("script:not([src])")) {
    const src = s.textContent;
    const single = [...src.matchAll(/\b(?:speaker_?)?notes?\b["']?\s*[:=]\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/gi)].map((m) => m[2]);
    const lists = [...src.matchAll(/\b(?:speaker_?)?notes\b["']?\s*[:=]\s*(?=[[{])/gi)].flatMap((m) => strings(src, m.index + m[0].length));
    for (const t of [...single, ...lists]) if (t.trim().length >= 8) script.add(t);
  }
  const clean = (t) => t.replace(/\\n/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
  // A notes panel that shows the current slide's note repeats one of them, with a heading: leave it out.
  const notes = [...found, ...[...script].map(clean)];
  const dom = found.filter((t) => !notes.some((o) => o.length >= 20 && o.length < t.length && t.includes(o.slice(0, 40))));
  return { dom: dom.length, script: script.size, samples: [...dom, ...script].slice(0, 14).map(clean) };
}

/** Does the last slide look like a thank-you or Q&A slide: little text, and a closing phrase? */
export function closingSlide(texts) {
  const t = texts.filter((x) => !isNumberish(x)).join(" ");
  return t.length < 150 && /감사합니다|고맙습니다|감사드립니다|thank\s*you|thanks|Q\s*&\s*A|질의\s*응답|질문\s*있으신가요/i.test(t);
}
