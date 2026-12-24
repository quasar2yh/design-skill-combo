// Design Skill Combo votes: a Google Apps Script web app bound to a Google Sheet (docs/adr/0002).
// The gallery POSTs each like, unlike and tournament champion here under an anonymous device ID; every event becomes
// one row of the "events" sheet, which is the source of truth. GitHub Actions GETs the totals every five minutes with
// the read key and writes them to votes.json on the votes branch. Setup: votes/SETUP.md.

const SHEET = "events";
const HEADER = ["at", "device", "type", "prompt", "run"];
const TYPES = ["like", "unlike", "champion"];
const ID = /^[a-z0-9][a-z0-9._-]{0,119}$/;
const DEVICE = /^[a-z0-9-]{8,64}$/;
const PER_HOUR = 120; // events one device may send in an hour
const MAX_ROWS = 200000; // stop taking events past this many rows

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(SHEET);
  if (!s) {
    s = book.insertSheet(SHEET);
    s.appendRow(HEADER);
    s.setFrozenRows(1);
  }
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// One event from the gallery: {type, prompt, run, device}. The body is sent as text/plain so the browser needs no
// preflight; the gallery does not read the reply.
function doPost(e) {
  let ev;
  try { ev = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "json" }); }
  const type = String(ev.type || ""), prompt = String(ev.prompt || ""), run = String(ev.run || ""), device = String(ev.device || "");
  if (TYPES.indexOf(type) < 0 || !ID.test(prompt) || !ID.test(run) || run.indexOf(prompt + "__") !== 0 || !DEVICE.test(device)) {
    return json_({ ok: false, error: "invalid" });
  }
  const cache = CacheService.getScriptCache();
  const key = "n:" + device;
  const n = Number(cache.get(key) || 0);
  if (n >= PER_HOUR) return json_({ ok: false, error: "rate" });
  cache.put(key, String(n + 1), 3600);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false, error: "busy" });
  try {
    const s = sheet_();
    if (s.getLastRow() >= MAX_ROWS) return json_({ ok: false, error: "full" });
    s.appendRow([new Date().toISOString(), device, type, prompt, run]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

// Totals for the Actions job: ?key=<READ_KEY>. Each device counts once per run (its last like or unlike) and once per
// prompt (its last champion). Device IDs never leave the sheet.
function doGet(e) {
  const want = PropertiesService.getScriptProperties().getProperty("READ_KEY");
  if (!want || !e || !e.parameter || e.parameter.key !== want) return json_({ ok: false, error: "forbidden" });
  const asOf = new Date().toISOString();
  const rows = sheet_().getDataRange().getValues().slice(1);
  const liked = {}, champ = {};
  rows.forEach(function (r) {
    const device = r[1], type = r[2], prompt = r[3], run = r[4];
    if (type === "like" || type === "unlike") liked[device + " " + run] = type === "like" ? run : null;
    else if (type === "champion") champ[device + " " + prompt] = { prompt: prompt, run: run };
  });
  const likes = {}, champions = {};
  Object.keys(liked).forEach(function (k) { const run = liked[k]; if (run) likes[run] = (likes[run] || 0) + 1; });
  Object.keys(champ).forEach(function (k) {
    const c = champ[k];
    champions[c.prompt] = champions[c.prompt] || {};
    champions[c.prompt][c.run] = (champions[c.prompt][c.run] || 0) + 1;
  });
  return json_({ ok: true, asOf: asOf, events: rows.length, likes: likes, champions: champions });
}
