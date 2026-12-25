// Likes and tournament champions shared across visitors (docs/adr/0002). This browser keeps its own in localStorage.
// When the site has a votes endpoint, it also sends each change to the Apps Script web app under an anonymous device
// ID, and reads everyone's totals from votes.json, which the votes workflow refreshes every five minutes. A change made
// here after that file's asOf is added on top, so it shows at once and is not counted twice once the file catches up.
import { ALL, DATA, tourRecord } from "./gallery.js";

const LIKES = "dsb-likes";
const CHAMPS = "dsb-champions";
const DEVICE = "dsb-device";
/** Everyone's totals: {asOf (ms), likes: {run: n}, champions: {prompt: {run: n}}}, or null when not loaded. */
let FEED = null;

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
export const sharing = () => Boolean(DATA?.votes?.endpoint);
const asOf = () => FEED?.asOf ?? 0;
const promptOfRun = (id) => id.split("__")[0];

function deviceId() {
  let id = localStorage.getItem(DEVICE);
  if (!/^[a-z0-9-]{8,64}$/.test(id ?? "")) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(DEVICE, id);
  }
  return id;
}

/**
 * The records: likes are {run id: {on, at, was, sent}}, champions {prompt: {run, at, was, sent}}. `was` is what
 * everyone's totals counted for this browser before its latest change. Older pages kept likes as a list of IDs.
 */
function likeBook() {
  const v = read(LIKES, {});
  if (!Array.isArray(v)) return v;
  const at = Date.now();
  const book = Object.fromEntries(v.map((id) => [id, { on: true, at, was: false, sent: false }]));
  write(LIKES, book);
  return book;
}
const counted = (r) => r.sent && r.at <= asOf();
function change(book, key, value, valueOf, none) {
  const prev = book[key];
  const was = !prev ? none : counted(prev) ? valueOf(prev) : prev.was;
  book[key] = { ...value, at: Date.now(), was, sent: false };
}

function send(ev) {
  if (!sharing()) return Promise.resolve(false);
  return fetch(DATA.votes.endpoint, {
    method: "POST", mode: "no-cors", keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...ev, device: deviceId() }),
  }).then(() => true, () => false);
}
/** Send one record's event and mark it sent, unless it changed again in the meantime. */
function push(store, key, ev) {
  const at = read(store, {})[key]?.at;
  send(ev).then((ok) => {
    if (!ok) return;
    const book = read(store, {});
    if (book[key]?.at === at) { book[key].sent = true; write(store, book); }
  });
}
const likeEvent = (id, r) => ({ type: r.on ? "like" : "unlike", prompt: promptOfRun(id), run: id });

// ---------- likes ----------
export const isLiked = (id) => Boolean(likeBook()[id]?.on);
export function setLike(id, on) {
  const book = likeBook();
  change(book, id, { on }, (r) => r.on, false);
  write(LIKES, book);
  push(LIKES, id, likeEvent(id, book[id]));
  refreshLikes();
  return on;
}
/** Everyone's likes on a run, this browser's included; null while the totals are unknown. */
export function likeCount(id) {
  if (!FEED) return null;
  const r = likeBook()[id];
  const mine = !r || counted(r) ? 0 : (r.on ? 1 : 0) - (r.was ? 1 : 0);
  return Math.max(0, (FEED.likes[id] ?? 0) + mine);
}
/** Bring every like button on the page up to date without drawing the view again. */
export function refreshLikes() {
  for (const b of document.querySelectorAll("button.like[data-run]")) {
    b.setAttribute("aria-pressed", isLiked(b.dataset.run));
    const n = likeCount(b.dataset.run), el = b.querySelector(".like-n");
    if (el) el.textContent = n ? String(n) : "";
  }
}

// ---------- champions ----------
export function setChampion(prompt, run, { now = true } = {}) {
  const book = read(CHAMPS, {});
  if (book[prompt]?.run === run) return;
  change(book, prompt, { run }, (r) => r.run, null);
  write(CHAMPS, book);
  if (now) push(CHAMPS, prompt, { type: "champion", prompt, run });
}
/** How many people's latest tournament ended on each run of a prompt, this browser included; null while unknown. */
export function crowd(prompt) {
  if (!FEED) return null;
  const by = { ...(FEED.champions[prompt] ?? {}) };
  const r = read(CHAMPS, {})[prompt];
  if (r && !counted(r)) {
    if (r.was) by[r.was] = Math.max(0, (by[r.was] ?? 0) - 1);
    by[r.run] = (by[r.run] ?? 0) + 1;
  }
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  return { total, by, top: top ? { run: top[0], n: top[1] } : null };
}

// ---------- loading ----------
/** Send what this browser has not sent yet (champions chosen before sharing was on included), then read the totals. */
export async function loadVotes() {
  if (!sharing()) return false;
  const champs = read(CHAMPS, {});
  // Every medium's prompts, not only this page's: a champion picked on the other medium page is sent as well.
  for (const p of ALL.prompts) { const c = tourRecord(p.id).champion; if (c && !champs[p.id]) setChampion(p.id, c, { now: false }); }
  for (const [id, r] of Object.entries(likeBook())) if (!r.sent) push(LIKES, id, likeEvent(id, r));
  for (const [prompt, r] of Object.entries(read(CHAMPS, {}))) if (!r.sent) push(CHAMPS, prompt, { type: "champion", prompt, run: r.run });
  if (!DATA.votes.feed) return false;
  try {
    const res = await fetch(`${DATA.votes.feed}?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" });
    // No votes branch yet means nobody's votes have been gathered: start from zero.
    const f = res.ok ? await res.json() : res.status === 404 ? {} : null;
    if (!f) return false;
    FEED = { asOf: Date.parse(f.asOf) || 0, likes: f.likes ?? {}, champions: f.champions ?? {} };
    return true;
  } catch {
    return false;
  }
}
