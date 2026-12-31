// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: dumbbell;

/*
 * Go2FGym — "Go to the f***g gym". Offline home-gym exercise library and
 * workout log for Scriptable (iOS). https://github.com/gadominas/Go2FGym
 *
 * - Pick muscle groups, browse matching exercises, see a 2-frame animated
 *   demo, step-by-step instructions and your last performance.
 * - Log sets (weight + reps), rest timer, finish and save to history.
 * - Everything works offline after the one-time library download.
 * - Run it as a widget (Home Screen or Lock Screen) to see your last workout and this week's
 *   (app-blueprints · widgets: the shared frame with the Go2FGym logo tile).
 * - Opens on a 2.4 s launch screen with the Go2FGym dumbbell (app-blueprints · launch-screen).
 * - Without an AI key, a short card now and then shows what the AI coach adds (app-blueprints · ai-invitation).
 *   The BLUEPRINTS block below lists every shared blueprint this app follows (Settings › Built with).
 * - Starts safely (app-blueprints · recipe safe-startup): window first, data after, nothing saved over a file
 *   that wasn't read, a damaged file kept aside (<name>.broken-<time>.json) so saving carries on, one window
 *   at a time, and a start-up log in Settings › Updates.
 *
 * Exercise data: free-exercise-db by yuhonas (Unlicense) — https://github.com/yuhonas/free-exercise-db
 * The photos come with it from an earlier project and their copyright is unclear: they are NOT known to be public
 * domain. Replace them before any commercial use (README › License).
 */

// ---------------------------------------------------------------- fixed choices
// Everything a user may want different lives in Settings (the sliders icon on the Train tab), saved in settings.json;
// see the settings defaults and the CONFIG registry further down (github.com/gadominas/app-blueprints · settings).
const LIBRARY = {
  dataUrl: "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json",
  imageBase: "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/",
};
// The two "after each workout" jobs; AI settings › What AI does turns both on or off.
const COACH = { autoAnalyze: true, autoStrava: true };

// ───────── AI invitation (app-blueprints · ai-invitation) ─────────
// What the invitation promises. Exactly three perks, each a real feature that needs a key.
const AI_INVITE = {
  title: "Give Go2FGym superpowers",            // punchy, names the app, at most 32 characters
  perks: [                                      // icon + at most 48 characters each
    { icon: "✦", text: "Workouts planned around your time and history" },
    { icon: "📋", text: "A coach's review after every workout" },
    { icon: "✍️", text: "Strava posts written in the tone you pick" },
  ],
};

// ---------------------------------------------------------------- version
// This build's version. When releasing, bump it and add a matching entry to releases.json.
const VERSION = '1.40.0';
const APP_ID = 'go2fgym';   // unique per app, never changes
const REPO_RAW = 'https://raw.githubusercontent.com/gadominas/Go2FGym/main/';
const SCRIPT_FILE = 'Go2FGym.js';   // the script's file name in the repository
const UPDATE_SNOOZE_MS = 2 * 24 * 3600 * 1000;   // "Later" = 2 days
const KC_UPDATE_SNOOZE = 'go2fgym-update-snooze';   // Keychain key, unique per app
// In a native shell (BuildIt) new versions come from the App Store or TestFlight, never from GitHub (Step 8).
const NATIVE_SHELL = (() => { try { return config.runsInNativeShell === true; } catch (e) { return false; } })();

// ── Anonymous usage counts (opt-in), sent to PostHog (app-blueprints · usage-analytics) ──
// Nothing is sent until KEY is filled in AND the person agrees. Each event carries a random install ID
// (made on this iPhone, not linked to any account), the app version and counts: never names, IDs from
// other services, text, photos or anything the app read. Events are anonymous (no person profiles).
// The key is PostHog's project key, made to sit in public apps: it can only add events.
// HOST must be the region the project lives in: PostHog's other region answers "accepted" and then drops the events.
const USAGE = { HOST: 'https://us.i.posthog.com', KEY: 'phc_yAi2PxJCRioWEKLF3uockdCf3QvyQdNABivwqpE4NCWR' };   // the shared project
const KC_INSTALL = 'go2fgym-install-id';

// ───────── Blueprints ─────────
// Shared blueprints this app was built with. One line per blueprint, in this exact shape:
// inventory tools read it without running the script, and Settings › Built with shows it.
const BLUEPRINTS = [
  { id: 'stability-patterns', name: 'Stability patterns', version: '1.0.2', since: '1.18.0' },
  { id: 'in-app-updates', name: 'In-app updates', version: '1.1.1', since: '1.18.0' },
  { id: 'settings', name: 'Settings', version: '2.0.1', since: '1.18.0' },
  { id: 'ai-configuration', name: 'AI configuration', version: '1.0.2', since: '1.18.0' },
  { id: 'launch-screen', name: 'Launch screen', version: '1.0.2', since: '1.18.0' },
  { id: 'widgets', name: 'Widgets', version: '1.1.1', since: '1.17.2' },
  { id: 'portrait-only', name: 'Portrait only', version: '1.0.0', since: '1.39.0' },
  { id: 'ai-invitation', name: 'AI invitation', version: '1.2.2', since: '1.18.0' },
  { id: 'audio-playback', name: 'Sound in silent mode', version: '1.0.2', since: '1.18.0' },
  { id: 'usage-analytics', name: 'Anonymous usage analytics', version: '1.1.1', since: '1.18.0' },
];
// What each blueprint is, shown when a Built with row is tapped (settings blueprint, Step 9).
// Written by `node tools/about.js` in app-blueprints from the versions in BLUEPRINTS; never edit by hand.
const BLUEPRINT_ABOUT = {
  'stability-patterns': { what: "The rules that keep the app opening on any iPhone.", does: "Uses iCloud only when this iPhone has it, keeps data on the phone otherwise, and checks the Keychain before reading from it.", drives: "Where the app keeps its data, the widget, the installer and in-app updates.", why: "A new phone, one without iCloud or one with nothing saved yet still opens the app, instead of stopping with an error." },
  'in-app-updates': { what: "The way the app offers and installs its own new versions.", does: "When the app opens it checks for a newer version, shows its three best features, and installs it with Update now; Later waits two days.", drives: "The update sheet, Settings › Updates and the installer.", why: "Fixes and features reach you without reinstalling by hand, and the app only replaces itself with a checked, newer copy." },
  'settings': { what: "The shared Settings sheet every app has.", does: "Keeps the app's look, behaviour and limits in one place; changes apply at once and survive updates.", drives: "Appearance (colours, layout, text size, font), the app's own choices, Updates, every adjustable value, and this Built with list.", why: "Nobody edits code to change a setting, and every app is set up the same familiar way." },
  'ai-configuration': { what: "How the app connects to Claude or OpenAI.", does: "Keeps your key in the iPhone Keychain, lets you pick the provider and model, tests the connection and counts the tokens each feature uses.", drives: "Settings › AI settings, every AI feature, and the ✦ AI label on everything AI wrote.", why: "Your key goes only to its own provider, you can see what AI uses, and the app still works without a key." },
  'launch-screen': { what: "The branded screen the app opens on.", does: "Shows the app's logo, name and tagline for about two and a half seconds; a tap skips it, and Reduce Motion keeps it still.", drives: "The first moment after the app opens, with the same logo as the icon and the widget.", why: "The app starts the same recognisable way every time while its page gets ready behind the screen, and the screen can never get stuck." },
  'widgets': { what: "The shared design for the app's Home Screen and Lock Screen widgets.", does: "Draws the app's logo and name, one headline figure or title, a few rows and an updated line, from the app's own data.", drives: "Every widget size, the Lock Screen versions, and the widget's settings.", why: "Widgets name their app, look like one family, say when their data is old, and never show a script error." },
  'portrait-only': { what: "The app stays upright: turn your iPhone or iPad sideways and the screen doesn't turn with it.", does: "When the device turns, the app turns the other way, so it stays upright in your hand, at the place you were, as if rotation were locked.", drives: "Every screen of the app, its sheets and its launch screen; not iOS's own keyboard, prompts and share sheet, which turn with the device.", why: "The app is laid out for portrait; sideways it would squeeze into a wide, short window and lose your place." },
  'ai-invitation': { what: "A short card that shows what AI adds to this app.", does: "While no AI key is set, it names three things AI can do here and takes you straight to adding a key; it comes back every few days at most, and Don't remind me again ends it.", drives: "The invitation at launch, and the hand-over to Settings › AI settings.", why: "Features that need a key are hidden without one, so they are easy to miss; this shows them without nagging or covering anything else." },
  'audio-playback': { what: "The rule that lets sound you asked for play with the Ring/Silent switch on.", does: "While the app reads, speaks or plays a sound you started, it tells iOS it is a media player, and gives sound back to other apps when it stops.", drives: "Reading aloud, spoken words, timer beeps and any other sound the app makes.", why: "Without it, iOS silently mutes the app while it looks as if it is playing." },
  'usage-analytics': { what: "Optional, anonymous counts of which features get used.", does: "Only after you say yes, it sends counts and fixed choices, never names, text, links or keys; turning it off stops sending and forgets the install ID.", drives: "The one-time question on the main page and Settings › Privacy.", why: "It shows what to improve next without collecting anything personal." },
};

// ---------------------------------------------------------------- storage
const fm = FileManager.local();
const ROOT = fm.joinPath(fm.documentsDirectory(), "Go2FGym");
// Move data from the pre-release "HomeGym" folder, if present.
const LEGACY = fm.joinPath(fm.documentsDirectory(), "HomeGym");
if (!fm.fileExists(ROOT) && fm.fileExists(LEGACY)) fm.move(LEGACY, ROOT);
const IMG = fm.joinPath(ROOT, "images");
const P = {
  raw: fm.joinPath(ROOT, "exercises.json"),
  meta: fm.joinPath(ROOT, "library-meta.json"),
  history: fm.joinPath(ROOT, "history.json"),
  draft: fm.joinPath(ROOT, "draft.json"),
  templates: fm.joinPath(ROOT, "saved-workouts.json"),
  body: fm.joinPath(ROOT, "body-profile.json"),
  consent: fm.joinPath(ROOT, "disclaimer-accepted.json"),
};
for (const d of [ROOT, IMG]) if (!fm.fileExists(d)) fm.createDirectory(d, true);

// ---------------------------------------------------------------- settings (app-blueprints · settings)
// Choices live in settings.json in iCloud Drive › Scriptable › Go2FGym; workouts and the library stay where they are.
// iCloud is only touched when this script itself lives in iCloud Drive. On a phone that isn't signed in to iCloud,
// the iCloud file manager ends the script with "iCloud is not supported", and try/catch can't stop that.
const ICLOUD_OK = (() => { try { return /\/Mobile Documents\//.test(module.filename); } catch (e) { return false; } })();
const icloudFm = () => (ICLOUD_OK ? FileManager.iCloud() : null);
const sfm = icloudFm() || FileManager.local();
const SET_DIR = sfm.joinPath(sfm.documentsDirectory(), "Go2FGym");
const SP = (n) => sfm.joinPath(SET_DIR, n + ".json");
// A short start-up log on the phone (local, not iCloud): Settings › Updates › Start-up log, and on screen if opening stalls.
const LOG_PATH = FileManager.local().joinPath(FileManager.local().documentsDirectory(), APP_ID + "-startup.log");
function startLog(msg) {
  try {
    const lfm = FileManager.local(), line = new Date().toISOString().slice(11, 19) + "  " + msg;
    const old = lfm.fileExists(LOG_PATH) ? lfm.readString(LOG_PATH).split("\n").slice(-60) : [];
    lfm.writeString(LOG_PATH, old.concat(line).join("\n"));
  } catch (e) {}
}
const loadIssues = [];    // files that didn't arrive (iCloud too slow, or unreadable): never written this run
const loadRepaired = [];  // files that arrived damaged: kept aside as <name>.broken-<time>.json, then started fresh
async function load(n, def, waitMs = 10000) {
  const p = SP(n);
  if (!sfm.fileExists(p)) return def;
  let txt;
  try {
    if (sfm.isFileStoredIniCloud(p) && !sfm.isFileDownloaded(p)) {
      // iCloud can take a long time (or forever, offline): never let start-up hang on it
      await Promise.race([sfm.downloadFileFromiCloud(p), new Promise(r => Timer.schedule(waitMs, false, r))]);
      if (!sfm.isFileDownloaded(p)) { loadIssues.push(n); startLog(`iCloud didn't deliver ${n}.json in ${waitMs / 1000} s`); return def; }
    }
    txt = sfm.readString(p);
  } catch (e) { loadIssues.push(n); startLog(`Couldn't read ${n}.json: ${e}`); return def; }   // not read: never saved over
  try { return JSON.parse(txt); }
  catch (e) { keepBroken(sfm, p, n, txt); return def; }
}
// It arrived but is damaged: keep a copy next to it, then start this file fresh so saving can carry on (1.1.0).
// Without this, one damaged file stopped the app from ever saving again. The widget reads the data on every refresh
// and never saves, so a copy that's already there is not made again. The parse error isn't logged: it can quote the file.
function keepBroken(fm, p, n, txt) {
  try {
    const base = p.replace(/\.json$/, ""), dir = p.slice(0, p.lastIndexOf("/")), pre = base.slice(dir.length + 1) + ".broken-";
    let kept = false;
    try { kept = fm.listContents(dir).some(f => f.startsWith(pre) && fm.readString(fm.joinPath(dir, f)) === txt); } catch (_) {}
    if (!kept) fm.writeString(base + ".broken-" + Date.now() + ".json", txt);
    if (!loadRepaired.includes(n)) loadRepaired.push(n);
    startLog(`${n}.json was damaged (not valid JSON); ${kept ? "a copy was already kept" : "kept a copy"} and started it fresh`);
  } catch (e) { loadIssues.push(n); startLog(`${n}.json was damaged and couldn't be copied aside`); }   // no copy, no overwrite
}
// Settings that were never read are never saved over (set in loadSettings). Data files have their own guard (writeJSON, aiWrite).
let settingsOk = false;
let dataLoaded = false;   // set by loadData(): data files are only written once they were read
const write = (n, v) => {
  if (n === "settings" && !settingsOk) return false;
  try { if (!sfm.fileExists(SET_DIR)) sfm.createDirectory(SET_DIR, true); sfm.writeString(SP(n), JSON.stringify(v)); return true; }
  catch (e) { console.warn(`Couldn't save ${n}: ${e}`); return false; }
};

// Equipment the library can include; the first four are on by default.
const EQUIPMENT = ["body only", "dumbbell", "barbell", "bands", "kettlebells", "e-z curl bar", "medicine ball", "exercise ball", "foam roll", "other"];
// Defaults first, saved choices on top (loadSettings runs before the app and the widget).
const settings = {
  theme: "auto", density: "comfortable", font: "sans", textSize: 1,
  unit: "kg",
  equipment: ["body only", "dumbbell", "barbell", "bands"],
  strongman: false, olympic: false,   // exercise types that need a platform, coach or special gear
  icloudBackup: true,   // mirror history.json to iCloud Drive/Scriptable/Go2FGym-backup
  checkUpdates: true,   // offer new versions from GitHub (asks again 2 days after "Later")
  silentBeep: false,    // retired in 1.25.0: the app never plays audio itself
  restAlert: true,      // notification sound when a rest is over (plays over music, also with the phone locked)
  shareUsage: false, usageAsked: false,  // anonymous usage counts: off until the person agrees
  stravaMode: "funny",  // default tone for Strava posts
  goal: "strength",     // training goal that steers the muscle map and the next workout: run, sprint, strength, look, bb
  cfg: {},
  // aiInvite: { next, shown, later, off }   the AI invitation's schedule (internal state, no UI)
};
const saveSettings = () => write("settings", settings);
let usageQueue = [], usageTimer = null;
const usageAvailable = () => !!USAGE.KEY;
const usageOn = () => usageAvailable() && !!settings.shareUsage;
function installId() {
  if (Keychain.contains(KC_INSTALL)) return Keychain.get(KC_INSTALL);
  const id = UUID.string().toLowerCase();
  Keychain.set(KC_INSTALL, id);
  return id;
}
function track(event, props = {}) {
  if (!usageOn()) return;
  try {
    usageQueue.push({ event, timestamp: new Date().toISOString(),
      properties: Object.assign({ distinct_id: installId(), $process_person_profile: false, app: APP_ID, app_version: VERSION, $lib: APP_ID }, props) });
    if (usageQueue.length >= 25) flushUsage();
    else if (!usageTimer) usageTimer = Timer.schedule(3000, false, () => { usageTimer = null; flushUsage(); });
  } catch (e) {}
}
let usageLast = null;   // { at, events, ok, status, host, error }: shown in Settings › Privacy
async function postUsage(host, batch) {
  const r = new Request(host + '/batch/');
  r.method = 'POST'; r.timeoutInterval = 10; r.headers = { 'Content-Type': 'application/json' };
  r.body = JSON.stringify({ api_key: USAGE.KEY, batch });
  let body = '';
  try { body = await r.loadString(); } catch (e) { return { ok: false, status: 0, host, error: String(e.message || e) }; }
  const status = (r.response && r.response.statusCode) || 0;
  return { ok: status >= 200 && status < 300, status, host, error: status >= 200 && status < 300 ? '' : String(body || '').slice(0, 200) };
}
// Sends what's queued in one request. Never slows the app; if it fails, those counts are gone (and the log says why).
async function flushUsage() {
  if (!usageQueue.length) return usageLast;
  if (!usageOn()) { usageQueue = []; return usageLast; }
  const batch = usageQueue.splice(0, usageQueue.length);
  const res = await postUsage(USAGE.HOST, batch);
  usageLast = Object.assign({ at: Date.now(), events: batch.length }, res);
  try { startLog(`usage: ${batch.length} event${batch.length === 1 ? '' : 's'} → ${res.ok ? 'sent to ' + res.host.replace('https://', '') : 'not sent: ' + (res.status ? 'HTTP ' + res.status + ' ' : '') + res.error}`); } catch (e) {}
  return usageLast;
}
function usageStatus() {
  const u = usageLast;
  if (!u) return '';
  const t = new Date(u.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return u.ok ? `Last sent ${t}: ${u.events} event${u.events === 1 ? '' : 's'}, accepted (${u.host.replace('https://', '')})`
              : `Last try ${t} failed: ${u.status ? 'HTTP ' + u.status + ' ' : ''}${u.error}`;
}
function setUsage(on) {
  settings.shareUsage = !!on; settings.usageAsked = true; saveSettings();
  if (on) track('usage_opt_in');
  else { usageQueue = []; if (Keychain.contains(KC_INSTALL)) Keychain.remove(KC_INSTALL); }   // a fresh ID if switched on again
}
const skipCategories = () => [settings.strongman ? null : "strongman", settings.olympic ? null : "olympic weightlifting"].filter(Boolean);

// Every key the page may change, with its check and what closing Settings must then do.
const SET_KEYS = {
  theme: [(v) => v === "auto" || !!PALETTES[v], ""], density: [(v) => ["comfortable", "compact", "tiny"].includes(v), ""],
  font: [(v) => ["sans", "serif"].includes(v), ""], textSize: [(v) => [0.92, 1, 1.12, 1.25].includes(+v), ""],
  unit: [(v) => ["kg", "lb"].includes(v), "reload"],
  strongman: ["bool", "library"], olympic: ["bool", "library"],
  icloudBackup: ["bool", ""], checkUpdates: ["bool", ""], shareUsage: ["bool", ""], silentBeep: ["bool", ""], restAlert: ["bool", ""],
  stravaMode: [(v) => ["serious", "funny", "neutral"].includes(v), ""],
  goal: [(v) => ["run", "sprint", "strength", "look", "bb"].includes(v), ""],
  depthProgress: [(v) => ["short", "full"].includes(v), ""], depthBody: [(v) => ["short", "full"].includes(v), ""],
};
// Returns the effect ('', 'library' or 'reload'), or null when the key or value isn't allowed.
function setSetting(k, v) {
  const s = SET_KEYS[k];
  if (!s) return null;
  if (s[0] === "bool") v = v === true || v === "true";
  else if (!s[0](v)) return null;
  if (k === "textSize") v = +v;
  settings[k] = v;
  return s[1];
}
// Equipment is a list: one switch per item, at least one kept on.
function toggleEquipment(name) {
  if (!EQUIPMENT.includes(name)) return null;
  const on = settings.equipment.includes(name);
  if (on && settings.equipment.length === 1) return null;
  settings.equipment = on ? settings.equipment.filter((x) => x !== name) : EQUIPMENT.filter((x) => x === name || settings.equipment.includes(x));
  return "library";
}

async function loadSettings() {
  const inWidget = config.runsInWidget || config.runsInAccessoryWidget;   // a widget run only reads, it never saves
  const saved = await load("settings", null);
  settingsOk = !loadIssues.includes("settings");   // settings that were never read are never saved over
  if (saved) Object.assign(settings, saved);
  if (!settings.audioMix1) {   // 1.18.1: never take other apps' audio unless asked; the old default was on
    settings.silentBeep = false;
    settings.audioMix1 = true;
    if (saved && settingsOk && !inWidget) saveSettings();
  }
  const d = { theme: "auto", density: "comfortable", font: "sans", textSize: 1, unit: "kg", stravaMode: "funny" };
  for (const k of Object.keys(d)) if (setSetting(k, settings[k]) === null) settings[k] = d[k];
  settings.equipment = Array.isArray(settings.equipment) ? EQUIPMENT.filter((x) => settings.equipment.includes(x)) : [];
  if (!settings.equipment.length) settings.equipment = ["body only", "dumbbell", "barbell", "bands"];
  settings.cfg = settings.cfg && typeof settings.cfg === "object" ? settings.cfg : {};
  if (!saved && !inWidget) saveSettings();
}

// Everything tunable lives here; the Settings screen edits these (stored in settings.cfg, defaults below).
const CONFIG = [
  ["Timing", [
    { k: "restSeconds", label: "Rest timer", help: "Started after each set you tick off", unit: "s", def: 90, min: 30, max: 300, step: 15 },
  ]],
  ["Downloads", [
    { k: "parallelDownloads", label: "Photos downloaded at once", help: "Higher is faster but heavier on the network", unit: "", def: 6, min: 1, max: 12, step: 1 },
  ]],
  ["Widget", [
    { k: "widgetRefreshMin", label: "Ask iOS to refresh every", help: "iOS decides the exact timing", unit: "min", def: 30, min: 15, max: 240, step: 15 },
    { k: "widgetStaleMin", label: "Mark the widget as out of date after", help: "Older data shows \"Updated …\" in amber", unit: "min", def: 720, min: 60, max: 2880, step: 60 },
  ]],
];
const CFG_FLAT = CONFIG.flatMap(([, items]) => items);
const cfgDef = (k) => CFG_FLAT.find((x) => x.k === k);
const cfg = (k) => { const v = settings.cfg && settings.cfg[k]; return v === undefined ? cfgDef(k).def : v; };
function setCfg(k, v) {
  const d = cfgDef(k);
  if (!d) return "Unknown setting";
  settings.cfg = settings.cfg || {};
  if (v === null) { delete settings.cfg[k]; return ""; }   // Reset
  v = Number(String(v).replace(",", "."));   // accept a decimal comma
  if (!isFinite(v)) v = d.def;
  v = Math.min(d.max, Math.max(d.min, v));
  v = d.step < 1 ? Math.round(v / d.step) * d.step : Math.round(v);
  v = Number(v.toFixed(2));
  if (v === d.def) delete settings.cfg[k]; else settings.cfg[k] = v;   // store only what differs
  return "";
}

// Six palettes on the shared colour tokens. Go2FGym red is the accent in all of them; done (the green tick)
// and iron (the darkest plate) are this app's own extra colours. The other plate colours are fixed artwork.
const PALETTES = {
  ink:      { paper: "#E8EBEE", sheet: "#FFFFFF", ink: "#14181C", ink2: "#363D44", muted: "#5A636C", rule: "#D2D7DC", signal: "#C8102E", signalWash: "#F8DDE1", amber: "#9A6200", amberWash: "#FDF0D2", danger: "#B3261E", done: "#2E8B3E", iron: "#2A2E33", scheme: "light" },
  sepia:    { paper: "#F3EAD6", sheet: "#FBF5E6", ink: "#2A1F14", ink2: "#4B3B2A", muted: "#73604A", rule: "#E1D3B5", signal: "#B5122C", signalWash: "#F3D8D2", amber: "#A16207", amberWash: "#F6E5BF", danger: "#9F1239", done: "#3F7A3A", iron: "#3A2F25", scheme: "light" },
  mint:     { paper: "#F1F6F3", sheet: "#FFFFFF", ink: "#0D2318", ink2: "#2C4A3B", muted: "#556D60", rule: "#D3E2D9", signal: "#C8102E", signalWash: "#F8DDE1", amber: "#B45309", amberWash: "#FBEED8", danger: "#B91C1C", done: "#15803D", iron: "#22302A", scheme: "light" },
  contrast: { paper: "#FFFFFF", sheet: "#FFFFFF", ink: "#000000", ink2: "#111111", muted: "#333333", rule: "#9A9A9A", signal: "#A30020", signalWash: "#FFE0E5", amber: "#7A4B00", amberWash: "#FFEEC2", danger: "#A30000", done: "#006B2E", iron: "#000000", scheme: "light" },
  slate:    { paper: "#1C2128", sheet: "#22272E", ink: "#E6EDF3", ink2: "#C5CED8", muted: "#9AA5B1", rule: "#373E47", signal: "#F0485F", signalWash: "#3D1E25", amber: "#E3B341", amberWash: "#3A2F12", danger: "#FF8A7A", done: "#45AD59", iron: "#12161B", scheme: "dark" },
  night:    { paper: "#16191C", sheet: "#22272B", ink: "#EEF1F4", ink2: "#CDD3D9", muted: "#9AA4AD", rule: "#353B41", signal: "#E8344B", signalWash: "#3A1A20", amber: "#F5C04A", amberWash: "#2D240C", danger: "#FF8F7A", done: "#45AD59", iron: "#0F1113", scheme: "dark" },
};
const PALETTE_CSS = Object.entries(PALETTES).map(([k, p]) => `[data-theme=${k}]{--paper:${p.paper};--sheet:${p.sheet};--ink:${p.ink};--ink-2:${p.ink2};--muted:${p.muted};--rule:${p.rule};--signal:${p.signal};--signal-wash:${p.signalWash};--amber:${p.amber};--amber-wash:${p.amberWash};--danger:${p.danger};--done:${p.done};--p-iron:${p.iron};--brand-f:${p.scheme === "dark" ? "#A3E635" : "#4D7C0F"};color-scheme:${p.scheme}}`).join("\n");

// The look for the first paint, so the page never flashes the default palette (the page keeps Auto live afterwards).
function lookState() {
  return { theme: settings.theme, density: settings.density, font: settings.font, textSize: settings.textSize,
           shown: settings.theme === "auto" ? (Device.isUsingDarkAppearance() ? "night" : "ink") : settings.theme };
}

// What the Settings sheet shows. Keys never go to the page: AI settings has its own sheet.
function settingsState() {
  return {
    settings: Object.assign(Object.fromEntries(Object.keys(SET_KEYS).map((k) => [k, settings[k]])), { equipment: settings.equipment }),
    equipmentAll: EQUIPMENT,
    icloudOk: !!icloudFm(),   // stability-patterns: iCloud-only features say so without iCloud
    cfg: Object.fromEntries(CFG_FLAT.map((d) => [d.k, cfg(d.k)])),
    cfgSchema: CONFIG.map(([title, items]) => ({ title, items })),
    palettes: PALETTES, version: VERSION, nativeShell: NATIVE_SHELL, appName: "Go2FGym",
    blueprints: BLUEPRINTS, blueprintAbout: BLUEPRINT_ABOUT,
    hasKey: !!aiKey(), aiStatus: aiStatusLine(),
    usageAvailable: usageAvailable(), usageStatus: usageStatus(),
  };
}

// Bump when the disclaimer text changes materially, so users accept it again.
const DISCLAIMER_VERSION = 2;

// Height of the sun above the horizon in degrees (a standard low-precision solar formula; good to about a degree).
function solarElevation(lat, lon, ms) {
  const rad = Math.PI / 180, n = ms / 864e5 + 2440587.5 - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, eps = (23.439 - 0.0000004 * n) * rad;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const gmst = ((18.697374558 + 24.06570982441908 * n) % 24) * 15 * rad;
  const ha = gmst + lon * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}
// Sports items from a Wikipedia "On this day" list: athletes born that day, and sports events.
const SPORT_RE = /\b(foot(ball|baller)|soccer|athlete|sprinter|runner|marathon|olympi\w*|paralympi\w*|tennis|basketball|baseball|ice hockey|hockey|boxer|boxing|wrestler|wrestling|weightlift\w*|bodybuild\w*|powerlift\w*|swimmer|cyclist|cycling|tour de france|skier|skiing|biathl\w*|ski jump\w*|figure skat\w*|speed skat\w*|gymnast|golfer|cricketer|rugby|racing driver|formula one|motorcycle racer|jockey|volleyball|handball|decathl\w*|heptathl\w*|javelin|pole vault\w*|high jump\w*|long jump\w*|shot put\w*|discus|rower|fencer|judoka|karateka|martial artist|mixed martial|world cup|grand slam|wimbledon|super bowl|stanley cup|world record|gold medal|world champion\w*|championships?|fifa|uefa|nba|nfl|nhl|world series|bobsle\w*|luge|luger|skeleton racer|biathlete|snowboard\w*|triathl\w*|archer|canoeist|kayaker|darts player|snooker|table tennis|badminton|squash player|curler|equestrian|surfer|skateboarder|basketball player|footballer|grandmaster|chess player|sportsman|sportswoman|sportsperson|athletics)\b/i;
// Events nobody wants on a workout card: accidents, attacks and deaths.
const GRIM_RE = /\b(kill\w*|dead|deaths?|dies|died|fatal\w*|crash\w*|disaster|massacre\w*|bomb\w*|riot\w*|murder\w*|terror\w*|stampede|hostages?|suicide|war|collapse[sd]?|injur\w*)\b/i;
function sportFacts(arr, kind) {
  return (Array.isArray(arr) ? arr : []).map((x) => {
    const text = String(x.text || ""), pages = x.pages || [];
    // For a birthday, the page about that person (not a club or country also linked): it says what they did
    const name = text.split(",")[0].replace(/\s*\(.*$/, "").trim().toLowerCase();
    const own = kind === "born" ? pages.find((q) => { const t = String((q.titles && q.titles.normalized) || q.title || "").replace(/_/g, " ").replace(/\s*\(.*$/, "").trim().toLowerCase(); return t && t === name; }) : null;
    const desc = String((own || pages[0] || {}).description || "");
    const hay = `${text} ${desc}`;
    if (!text || !SPORT_RE.test(hay) || (kind === "event" && GRIM_RE.test(text))) return null;
    return { kind, year: x.year, text: text.slice(0, 260), about: own ? String(own.extract || "").replace(/\s+/g, " ").slice(0, 700) : "", baltic: /lithuan|latvi|eston/i.test(hay) };
  }).filter(Boolean).slice(0, 60);
}
// A photo no bigger than max pixels on its long side (camera photos are 12+ MP; the card needs ~1080).
function shrinkPhoto(img, max) {
  const w = img.size.width, h = img.size.height, k = Math.min(1, max / Math.max(w, h));
  if (k >= 1) return img;
  const dc = new DrawContext();
  dc.size = new Size(Math.round(w * k), Math.round(h * k));
  dc.respectScreenScale = false;
  dc.opaque = true;
  dc.drawImageInRect(img, new Rect(0, 0, Math.round(w * k), Math.round(h * k)));
  return dc.getImage();
}
const J = (v) => JSON.stringify(v).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

// Your own data on this iPhone: read in loadData(), and only written once it was read, so a failed read is never saved over.
// The exercise library (exercises.json, library-meta.json, photos) is a download, not your data: it can always be fetched again.
const USER_FILES = [P.history, P.draft, P.consent, P.templates, P.body];
// A file that couldn't be read is never written this run (loadIssues). One that was read but is damaged is kept aside
// as <name>.broken-<time>.json and started fresh (keepBroken, loadRepaired), so saving carries on.
function readJSON(path, fallback) {
  if (!fm.fileExists(path)) return fallback;
  const user = USER_FILES.includes(path), n = fm.fileName(path);
  let txt;
  try { txt = fm.readString(path); }
  catch (e) {
    console.error(`Could not read ${path}: ${e}`);
    if (user) { loadIssues.push(n); startLog(`Couldn't read ${n}.json: ${e}`); }
    return fallback;
  }
  try { return JSON.parse(txt); }
  catch (e) {
    console.error(`${path} is not valid JSON`);   // the parser's message can quote the file, so it isn't logged
    if (user) keepBroken(fm, path, n, txt);   // the library is a download: it can always be fetched again
    return fallback;
  }
}
function writeJSON(path, value) {
  if (USER_FILES.includes(path) && !dataLoaded) return;   // never save over data that was never read
  fm.writeString(path, JSON.stringify(value));
}
function imgPath(rel) {
  return fm.joinPath(IMG, rel.replace(/\//g, "__"));
}

function icloudDir() {
  try {
    const ic = icloudFm();
    if (!ic) return null;
    const dir = ic.joinPath(ic.documentsDirectory(), "Go2FGym-backup");
    if (!ic.fileExists(dir)) ic.createDirectory(dir, true);
    return { ic, dir };
  } catch (e) {
    return null;
  }
}

function loadHistory() {
  const h = readJSON(P.history, null);
  return h && Array.isArray(h.sessions) ? h : { version: 1, sessions: [] };
}
function saveHistory(h) {
  if (!dataLoaded) return;   // a history that wasn't read is never saved, here or over the iCloud backup
  h.sessions.sort((a, b) => a.start.localeCompare(b.start));
  writeJSON(P.history, h);
  if (!settings.icloudBackup) return;
  const c = icloudDir();
  if (c) {
    try {
      c.ic.writeString(c.ic.joinPath(c.dir, "history.json"), JSON.stringify(h, null, 1));
    } catch (e) {
      console.log(`iCloud backup skipped: ${e}`);
    }
  }
}
// Restores history.json from the iCloud backup when it's missing, or (damaged = true) when it was damaged and has
// been kept aside. True when the backup's text was written to history.json.
async function restoreFromBackupIfNeeded(waitMs = 10000, damaged = false) {
  if (fm.fileExists(P.history) && !damaged) return false;
  const c = icloudDir();
  if (!c) return false;
  let p = c.ic.joinPath(c.dir, "history.json");
  const legacy = c.ic.joinPath(c.ic.joinPath(c.ic.documentsDirectory(), "HomeGym-backup"), "history.json");
  if (!c.ic.fileExists(p) && c.ic.fileExists(legacy)) p = legacy;
  try {
    if (c.ic.fileExists(p)) {
      if (!c.ic.isFileDownloaded(p)) {
        // iCloud can take a long time (or forever, offline): never let start-up hang on it. Until the backup is in,
        // history counts as unread, so a new workout can't replace the backup with a history of one.
        await Promise.race([c.ic.downloadFileFromiCloud(p), new Promise(r => Timer.schedule(waitMs, false, r))]);
        if (!c.ic.isFileDownloaded(p)) { loadIssues.push("history"); startLog(`iCloud didn't deliver the history backup in ${waitMs / 1000} s`); return false; }
      }
      fm.writeString(P.history, c.ic.readString(p));
      startLog("history restored from the iCloud backup");
      return true;
    }
  } catch (e) {
    console.log(`No backup restored: ${e}`);
  }
  return false;
}

// Data is read in loadData(): the app shows its first screen before reading it (the library alone is several MB,
// and the backup may have to come from iCloud). Code that runs before sees empty data, never undefined.
let lib = [], libById = {};                         // the exercise library, built from exercises.json and your equipment
let history = { version: 1, sessions: [] };         // your workouts
let draft = null, meta = null, consent = null;      // the workout in progress, the library's download date, the disclaimer
let templates = { version: 1, list: [] };           // saved workouts to start again with one tap
let body = { version: 1, profile: {}, report: null }; // the Body tab: your profile and the last AI report
// The widget passes true: it reads only the workouts, and never restores (a widget run never writes).
async function loadData(forWidget = false) {
  loadIssues.length = 0;   // loadRepaired is kept, so a damaged settings.json (read before this) still gets its toast
  if (!forWidget) await restoreFromBackupIfNeeded();
  history = loadHistory();
  if (!forWidget && loadRepaired.includes("history")) {
    // history.json was damaged and is kept aside: the iCloud backup comes before a fresh start.
    loadRepaired.splice(loadRepaired.indexOf("history"), 1);
    if (await restoreFromBackupIfNeeded(10000, true)) history = loadHistory();   // a damaged backup is kept aside in turn
    else if (!loadIssues.includes("history")) loadRepaired.push("history");      // no backup: started fresh
  }
  if (!forWidget) {
    draft = readJSON(P.draft, null);
    const t = readJSON(P.templates, null);
    templates = t && Array.isArray(t.list) ? t : { version: 1, list: [] };
    const b = readJSON(P.body, null);
    body = b && b.profile && typeof b.profile === "object" ? b : { version: 1, profile: {}, report: null };
    consent = readJSON(P.consent, null);
    meta = readJSON(P.meta, null);
    Object.assign(aiSettings, aiLoad("ai-settings", {}));
    usage = aiLoad("usage", usage);
    lib = buildLibrary();
    libById = Object.fromEntries(lib.map((e) => [e.id, e]));
  }
  dataLoaded = loadIssues.length === 0;   // anything missing: show what we have, save nothing over it
}

function toCSV(h) {
  const rows = [["date", "workout_id", "muscle_groups", "exercise", "set", `weight_${settings.unit}`, "reps"]];
  for (const s of h.sessions)
    for (const en of s.entries)
      en.sets.forEach((x, i) =>
        rows.push([s.start.slice(0, 10), s.id, (s.groups || []).join(" "), en.name, i + 1, x.w == null ? "" : x.w, x.r])
      );
  return rows
    .map((r) =>
      r
        .map((c) => {
          c = String(c);
          return /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c;
        })
        .join(",")
    )
    .join("\n");
}

// ---------------------------------------------------------------- widget data (app-blueprints · widgets)
// Muscle → group, as GROUPS in the page (webApp can't share code with this side), so the widget names a workout's groups like the app does.
const W_GROUPS = [
  ["Chest", ["chest"]], ["Back", ["lats", "middle back", "lower back", "traps"]],
  ["Legs", ["quadriceps", "hamstrings", "calves", "adductors", "abductors"]], ["Shoulders", ["shoulders", "neck"]],
  ["Arms", ["biceps", "triceps", "forearms"]], ["Glutes", ["glutes"]], ["Core", ["abdominals"]],
];
const dayStartMs = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const weekStartMs = (t) => { const d = new Date(dayStartMs(t)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };

// One workout as the widget needs it: when it started, its muscle groups (from its exercises, else the groups picked) and its sets.
function widgetWorkout(s, byId) {
  const names = new Set();
  for (const en of s.entries || []) {
    const pm = byId && byId[en.id] ? (byId[en.id].pm || [])[0] : null;
    const g = pm && W_GROUPS.find(([, ms]) => ms.includes(pm));
    if (g) names.add(g[0]);
  }
  if (!names.size) (s.groups || []).forEach((k) => names.add(String(k).charAt(0).toUpperCase() + String(k).slice(1)));
  const gsets = {};   // working sets per group, as the app counts them (first primary muscle of each exercise)
  for (const en of s.entries || []) {
    const pm = byId && byId[en.id] ? (byId[en.id].pm || [])[0] : null;
    const g = pm && W_GROUPS.find(([, ms]) => ms.includes(pm));
    if (g) gsets[g[0]] = (gsets[g[0]] || 0) + (en.sets || []).length;
  }
  return {
    start: Date.parse(s.start),
    groups: W_GROUPS.map(([n]) => n).filter((n) => names.has(n)),
    sets: (s.entries || []).reduce((n, en) => n + (en.sets || []).length, 0),
    gsets,
  };
}
// Weekly working-set targets per goal, as GOALS in the page (webApp can't share code with this side).
const W_GOALS = {
  run: ["Running", { glutes: 12, legs: 12, core: 10, back: 8, shoulders: 4, chest: 4, arms: 3 }],
  sprint: ["Sprinting", { glutes: 14, legs: 14, core: 8, back: 8, shoulders: 4, chest: 4, arms: 4 }],
  strength: ["Strength", { legs: 12, back: 12, chest: 10, glutes: 8, shoulders: 8, core: 6, arms: 6 }],
  look: ["Aesthetics", { chest: 12, back: 12, shoulders: 12, arms: 12, legs: 8, glutes: 8, core: 8 }],
  bb: ["Bodybuilding", { chest: 16, back: 16, shoulders: 14, arms: 14, legs: 14, glutes: 10, core: 8 }],
};
// Where to focus next, worked out at each widget refresh with the app's rules (Progress › Your goal): sets in the last
// 7 days against the goal's weekly targets; groups trained in the last day are recovering and never suggested.
function widgetFocus(list, goalKey) {
  const [goal, target] = W_GOALS[goalKey] || W_GOALS.strength;
  const now = Date.now(), since = now - 7 * 864e5;
  const rows = W_GROUPS.map(([name]) => {
    let sets = 0, last = null;
    for (const x of list) {
      const n = x.gsets ? x.gsets[name] || 0 : (x.groups.includes(name) ? Math.round(x.sets / Math.max(1, x.groups.length)) : 0);
      if (!n) continue;
      if (x.start >= since) sets += n;
      if (last == null || x.start > last) last = x.start;
    }
    const t = target[name.toLowerCase()], r = sets / t, days = last == null ? null : Math.floor((now - last) / 864e5);
    return { name, sets, t, gap: t - sets, status: r > 1.4 ? "over" : r >= 0.8 ? "ok" : r >= 0.4 ? "low" : "need", recovering: days != null && days < 1 && sets > 0 };
  });
  const pick = rows.filter((x) => (x.status === "need" || x.status === "low") && !x.recovering).sort((a, b) => b.gap - a.gap || b.t - a.t);
  const fallback = rows.filter((x) => x.status !== "over").sort((a, b) => b.gap - a.gap);
  const next = (pick.length ? pick : fallback).slice(0, 2);
  return { goal, next, over: rows.filter((x) => x.status === "over").map((x) => x.name) };
}
// The widget's snapshot: the last workout and this week's (start, groups, number of sets; no weights or notes).
function widgetSnapshot(history, byId) {
  const from = Math.min(weekStartMs(Date.now()), Date.now() - 14 * 864e5);   // this week, and two weeks for "train next"
  const desc = history.sessions.slice().sort((a, b) => b.start.localeCompare(a.start));
  return { goal: settings.goal || "strength", workouts: desc.filter((s, i) => i === 0 || Date.parse(s.start) >= from).slice(0, 30).map((s) => widgetWorkout(s, byId)) };
}

// Go2FGym: the last workout, then the rest of this week. Reads the snapshot the app saves; before the app has saved one
// (the first widget run after updating), it uses the workout log loadData(true) read. Read only: never writes, prunes or migrates.
async function widgetModel() {
  const snap = readWidget();
  let list = snap && Array.isArray(snap.workouts) ? snap.workouts : history.sessions.map((s) => widgetWorkout(s, null));
  list = list.filter((x) => x && isFinite(x.start)).sort((a, b) => b.start - a.start);
  const last = list[0];
  if (!last) return { empty: "No workouts yet. Tap to start one." };
  const monday = weekStartMs(Date.now());
  const week = list.filter((x) => x.start >= monday);
  const ago = Math.round((dayStartMs(Date.now()) - dayStartMs(last.start)) / 864e5);
  const sets = (n) => n + (n === 1 ? " set" : " sets");
  const f = new DateFormatter();
  f.dateFormat = "EEE";
  const rows = week.filter((x) => x !== last).map((x) => ({ text: x.groups.join(", ") || "Workout", sub: f.string(new Date(x.start)) + " · " + sets(x.sets) }));
  const fam = config.widgetFamily || "medium";
  const large = fam !== "small" && fam !== "medium" && !fam.startsWith("accessory");
  if (large) {   // large: the week as dots, Monday to Sunday
    const trained = new Set(week.map((x) => dayStartMs(x.start)));
    const dots = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return trained.has(d.getTime()) ? "●" : "○"; });
    rows.unshift({ text: dots.join(" "), sub: "This week, Monday to Sunday", tone: "accent" });
  }
  // Where to focus next, for the goal chosen in the app
  const fo = widgetFocus(list, settings.goal || (snap && snap.goal));   // settings first: a goal changed in the app shows at the next refresh
  const nextTxt = fo.next.length ? fo.next.map((x) => x.name).join(" + ") : "All on track";
  const why = fo.next.length ? fo.next.map((x) => `${x.name} ${x.sets}/${x.t}`).join(", ") + " sets this week" : "Rest, or light mobility";
  if (large && fo.over.length) rows.unshift({ icon: "✋", text: "Ease off: " + fo.over.join(", "), sub: "Over this week's target", tone: "warn" });
  rows.unshift({ icon: "🎯", text: "Next: " + nextTxt, sub: `${fo.goal} goal · ${why}`, tone: "accent" });
  if (fam === "small") {   // small: where to focus is the headline; the last workout goes in the footer
    return {
      kicker: "Train next",
      title: nextTxt,
      caption: `${fo.goal} goal`,
      rows: [],
      footer: "Last: " + (ago <= 0 ? "today" : ago === 1 ? "yesterday" : ago + " days ago"),
      accessory: { inline: "Next: " + nextTxt, line3: "Next: " + nextTxt },
    };
  }
  return {
    kicker: ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : ago + " days ago",
    title: last.groups.join(", ") || "Workout",
    caption: sets(last.sets),
    rows,
    footer: week.length + " this week",
    accessory: { inline: "Next: " + nextTxt, line3: "Next: " + nextTxt },
  };
}

// ---------------------------------------------------------------- library
function isHomeExercise(e) {
  const eq = e.equipment || "body only";
  return settings.equipment.includes(eq) && !skipCategories().includes(e.category);
}

function buildLibrary() {
  const raw = readJSON(P.raw, null);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isHomeExercise).map((e) => {
    const img = e.images || [];
    return {
      id: e.id,
      n: e.name,
      lv: e.level,
      eq: e.equipment || "body only",
      mech: e.mechanic,
      force: e.force,
      cat: e.category,
      pm: e.primaryMuscles || [],
      sm: e.secondaryMuscles || [],
      ins: e.instructions || [],
      img,
      has: img.length > 0 && fm.fileExists(imgPath(img[0])),
    };
  });
}
const forWeb = (lib) => lib.map(({ img, ...rest }) => rest);

async function syncLibrary(report) {
  await report({ phase: "Downloading exercise list", done: 0, total: 0 });
  const req = new Request(LIBRARY.dataUrl);
  req.timeoutInterval = 60;
  const all = await req.loadJSON();
  if (!Array.isArray(all) || !all.length) throw new Error("The exercise list came back empty. Check your connection and try again.");
  writeJSON(P.raw, all);

  const jobs = [];
  for (const e of all.filter(isHomeExercise))
    for (const rel of e.images || []) {
      const local = imgPath(rel);
      if (!fm.fileExists(local)) jobs.push({ rel, local });
    }

  let done = 0;
  let failed = 0;
  const total = jobs.length;
  await report({ phase: "Downloading photos", done, total });
  for (let i = 0; i < jobs.length; i += cfg("parallelDownloads")) {
    const batch = jobs.slice(i, i + cfg("parallelDownloads"));
    await Promise.all(
      batch.map(async (j) => {
        try {
          const r = new Request(LIBRARY.imageBase + encodeURI(j.rel));
          r.timeoutInterval = 30;
          const data = await r.load();
          if (data && r.response && r.response.statusCode === 200) fm.write(j.local, data);
          else failed++;
        } catch (e) {
          failed++;
        }
        done++;
      })
    );
    await report({ phase: "Downloading photos", done, total });
  }
  const meta = { syncedAt: new Date().toISOString(), failed };
  writeJSON(P.meta, meta);
  return meta;
}

// ---------------------------------------------------------------- in-app updates
// Compares "1.10.0" and "1.9.2" as numbers: returns 1, 0 or -1.
function cmpVer(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function updateSnoozed() {
  try {
    return Keychain.contains(KC_UPDATE_SNOOZE) && Date.now() < +Keychain.get(KC_UPDATE_SNOOZE);
  } catch (e) {
    return false;
  }
}
function snoozeUpdate() {
  Keychain.set(KC_UPDATE_SNOOZE, String(Date.now() + UPDATE_SNOOZE_MS));
}
function clearUpdateSnooze() {
  if (Keychain.contains(KC_UPDATE_SNOOZE)) Keychain.remove(KC_UPDATE_SNOOZE);
}

// Never throws and never blocks: any failure just means no update is offered this time.
async function checkForUpdate() {
  if (NATIVE_SHELL) return null;   // Step 8: updates come through the App Store
  if (!settings.checkUpdates || updateSnoozed()) return null;
  try {
    const req = new Request(`${REPO_RAW}releases.json?t=${Date.now()}`);
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (!data || !Array.isArray(data.releases)) return null;
    const newer = data.releases
      .filter((r) => r && r.version && cmpVer(r.version, VERSION) > 0)
      .sort((x, y) => cmpVer(y.version, x.version));
    if (!newer.length) return null;
    // The newest release's highlights first, topped up from older versions the user skipped.
    const highlights = [];
    newer.forEach((r) => (r.highlights || []).forEach((h) => {
      if (highlights.length < 3 && h && h.title) highlights.push(h);
    }));
    return {
      current: VERSION, latest: newer[0].version, title: newer[0].title || "",
      skipped: newer.length, highlights, script: data.script || SCRIPT_FILE,
    };
  } catch (e) {
    console.log(`Update check skipped: ${e}`);
    return null;
  }
}

async function applyUpdate(info) {
  if (NATIVE_SHELL) throw new Error('This app is updated through the App Store.');   // Step 8: never download code
  const req = new Request(`${REPO_RAW}${encodeURI((info && info.script) || SCRIPT_FILE)}?t=${Date.now()}`);
  req.timeoutInterval = 30;
  const code = await req.loadString();
  const okStatus = req.response && req.response.statusCode === 200;
  const m = code && code.match(/const VERSION = '([^']+)'/);
  // 1. A real script for THIS app, not an error page or another project's file
  if (!okStatus || !m || !code.includes(`const APP_ID = '${APP_ID}'`)) {
    throw new Error("The download didn't look right. Try again later.");
  }
  // 2. Actually newer: GitHub's cache can serve the old file for a few minutes after a release
  if (cmpVer(m[1], VERSION) <= 0) {
    throw new Error("GitHub is still serving the old version. Try again in a few minutes.");
  }
  // 3. Write it where the running script lives (iCloud or on the phone)
  const path = module.filename;
  let target = FileManager.local();
  try {
    const ic = icloudFm();
    if (ic && path.startsWith(ic.documentsDirectory())) target = ic;
  } catch (e) {
    /* iCloud off */
  }
  target.writeString(path, code);
  return m[1]; // the version now installed
}

// ─────────────── AI configuration ───────────────
// Follows github.com/gadominas/app-blueprints · blueprints/ai-configuration.md (reference: BlogPulse.js).
// Every AI request goes through aiCall. Keys live in the iOS Keychain only; the page sees them masked.

// AI providers. Keychain names are unique per app; models are defaults until the user picks one.
const AI = {
  anthropic: { key: "GO2FGYM_ANTHROPIC_KEY", model: "claude-haiku-5-5" },
  openai:    { key: "GO2FGYM_OPENAI_KEY",    model: "gpt-5.4-mini" },
};
const PROVIDERS = { anthropic: "Claude", openai: "OpenAI" };

// AI settings and token usage live in their own small JSON files on this iPhone (never the keys).
const aiFm = FileManager.local();
const aiPath = name => aiFm.joinPath(aiFm.documentsDirectory(), "go2fgym-" + name + ".json");
// Both are read in loadData() and, like your workouts, only written once they were read.
// One that was read but is damaged is kept aside as go2fgym-<name>.broken-<time>.json and started fresh (loadRepaired).
function aiLoad(name, fallback) {
  const p = aiPath(name);
  if (!aiFm.fileExists(p)) return fallback;
  let txt;
  try { txt = aiFm.readString(p); }
  catch (e) { console.log("AI: couldn't read " + name + ": " + e); loadIssues.push(name); startLog(`Couldn't read go2fgym-${name}.json: ${e}`); return fallback; }
  try { return JSON.parse(txt); }
  catch (e) { console.log("AI: " + name + " is not valid JSON"); keepBroken(aiFm, p, name, txt); return fallback; }
}
function aiWrite(name, data) {
  if (!dataLoaded) return;   // never save over AI settings or usage that were never read
  try { aiFm.writeString(aiPath(name), JSON.stringify(data)); } catch (e) { console.log("AI: couldn't save " + name + ": " + e); }
}
const aiSettings = {
  aiProvider: "anthropic",   // the provider marked "In use"
  ai: true,                  // background AI jobs on/off ("What AI does")
  // model:  { anthropic: "…", openai: "…" }   set when the user picks a model
  // models: { anthropic: { at, list: [{ id, name }] }, openai: … }   cached model lists
};   // the saved file is merged in by loadData()
const saveAiSettings = () => aiWrite("ai-settings", aiSettings);

const keyFor   = p => Keychain.contains(AI[p].key) ? Keychain.get(AI[p].key) : null;
const aiKey    = () => keyFor(aiSettings.aiProvider);   // the key of the provider in use
const modelFor = p => (aiSettings.model && aiSettings.model[p]) || AI[p].model;
const maskKey  = k => k ? (k.length > 14 ? k.slice(0, 7) + "…" + k.slice(-4) : "…" + k.slice(-4)) : null;

// Run once at start: move a key an earlier version stored elsewhere, then use whichever provider has a key.
function aiMigrate(oldKeyNames, oldModel) {
  for (const old of oldKeyNames || []) {
    if (!Keychain.contains(old)) continue;
    if (!Keychain.contains(AI.openai.key)) Keychain.set(AI.openai.key, Keychain.get(old));
    Keychain.remove(old);
    if (!keyFor("anthropic")) aiSettings.aiProvider = "openai";   // use the key that now exists
  }
  if (oldModel && !(aiSettings.model && aiSettings.model.openai)) aiSettings.model = Object.assign({}, aiSettings.model, { openai: oldModel });
  if (!PROVIDERS[aiSettings.aiProvider]) aiSettings.aiProvider = "anthropic";
  if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
  saveAiSettings();
}

async function askKey(p) {
  const cur = keyFor(p);
  const al = new Alert();
  al.title = `${PROVIDERS[p]} API key`;
  al.message = cur ? `The saved key ends in …${cur.slice(-4)}. Paste a new key to replace it.`
                   : "Paste your API key. It's stored in the iOS Keychain on this device only.";
  al.addSecureTextField(p === "openai" ? "sk-…" : "sk-ant-…", "");
  al.addAction("Save key");
  al.addCancelAction("Cancel");
  if (await al.present() !== 0) return false;
  const v = al.textFieldValue(0).trim();
  if (!v) return false;
  Keychain.set(AI[p].key, v);
  if (!aiKey()) aiSettings.aiProvider = p;   // first key saved: use that provider
  return true;
}

function removeKey(p) {
  if (Keychain.contains(AI[p].key)) Keychain.remove(AI[p].key);
}

// The only way the app calls AI. feature: a short tag for the usage table.
// provider: defaults to the one in use; "Test connection" passes the card's provider.
async function aiCall(system, user, maxTokens = 2500, feature = "other", provider = aiSettings.aiProvider) {
  const key = keyFor(provider);
  if (!key) throw new Error(`No ${PROVIDERS[provider]} key saved`);
  const openai = provider === "openai", model = modelFor(provider);
  const r = new Request(openai ? "https://api.openai.com/v1/chat/completions" : "https://api.anthropic.com/v1/messages");
  r.method = "POST";
  r.timeoutInterval = 90;
  if (openai) {
    r.headers = { "Authorization": "Bearer " + key, "Content-Type": "application/json" };
    r.body = JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }] });
  } else {
    r.headers = { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" };
    r.body = JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] });
  }
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "AI request failed");
  const u = j.usage || {};
  recordUsage(provider, model, feature,
    openai ? (u.prompt_tokens || 0) : (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
    openai ? (u.completion_tokens || 0) : (u.output_tokens || 0));
  return openai ? ((j.choices && j.choices[0] && j.choices[0].message.content) || "")
                : (j.content || []).map(c => c.text || "").join("");
}

// For prompts that ask for JSON: tolerate code fences and stray text around it.
function parseJSON(txt) {
  const s = String(txt).replace(/```json|```/g, "").trim();
  const a = s.search(/[\[{]/), b = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  return JSON.parse(s.slice(a, b + 1));
}

// Token usage, counted from what the provider reports, per provider, model, feature and local day.
var usage = { since: Date.now(), p: {} };   // read in loadData()
const aiDayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function recordUsage(provider, model, feature, tin, tout) {
  const P = usage.p[provider] = usage.p[provider] || { calls: 0, in: 0, out: 0, models: {}, features: {}, days: {} };
  const b = (o, k) => o[k] = o[k] || { calls: 0, in: 0, out: 0 };
  for (const x of [P, b(P.models, model), b(P.features, feature), b(P.days, aiDayKey())]) {
    x.calls++; x.in += tin; x.out += tout;
  }
  const days = Object.keys(P.days).sort();
  while (days.length > 400) delete P.days[days.shift()];   // keep about 13 months of days
  aiWrite("usage", usage);   // save after every call: the app can be closed at any moment
}

function resetUsage() { usage = { since: Date.now(), p: {} }; aiWrite("usage", usage); }

// The models the user's own key can call, newest first; cached so the menu works offline.
async function fetchModels(p) {
  const key = keyFor(p);
  if (!key) throw new Error(`Add a ${PROVIDERS[p]} key first`);
  const r = new Request(p === "openai" ? "https://api.openai.com/v1/models" : "https://api.anthropic.com/v1/models?limit=100");
  r.headers = p === "openai" ? { "Authorization": "Bearer " + key } : { "x-api-key": key, "anthropic-version": "2023-06-01" };
  r.timeoutInterval = 20;
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "Couldn't load models");
  let list = (j.data || []).map(m => ({
    id: m.id, name: m.display_name || m.id,
    t: m.created_at ? Date.parse(m.created_at) : (m.created || 0) * 1000,
  }));
  // OpenAI lists every model the key can reach; keep only the ones that write text.
  if (p === "openai") list = list.filter(m => /^(gpt-|o\d|chatgpt-)/.test(m.id)
    && !/(audio|realtime|tts|transcribe|image|search|embedding|instruct|moderation)/.test(m.id));
  list.sort((a, b) => b.t - a.t);
  aiSettings.models = aiSettings.models || {};
  aiSettings.models[p] = { at: Date.now(), list: list.map(m => ({ id: m.id, name: m.name })) };
  saveAiSettings();
  return list.length;
}

// Bridge actions from the AI settings sheet. Returns the toast to show ("" for none).
const AI_ACTIONS = ["aistate", "aikey", "airm", "aiprov", "aimodels", "aimodel", "aitest", "usagereset", "aitoggle"];
async function aiAction(head, m) {
  const P = PROVIDERS[m.v] ? m.v : aiSettings.aiProvider;
  let msg = "";
  switch (head) {
    case "aikey":
      if (await askKey(P)) {
        aiSettings.ai = true; saveAiSettings();
        try { const n = await fetchModels(P); msg = `${PROVIDERS[P]} key saved — ${n} models available`; }
        catch (e) { msg = `Key saved, but checking it failed: ${String(e.message || e).slice(0, 70)}`; }
      }
      break;
    case "airm": removeKey(P); msg = `${PROVIDERS[P]} key removed`;
      if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
      aiInviteKeyRemoved();   // AI invitation: no key left, so invite again from the next launch
      break;
    case "aiprov": if (PROVIDERS[m.v] && keyFor(m.v)) aiSettings.aiProvider = m.v; break;
    case "aimodels":
      try { const n = await fetchModels(P); msg = `${n} ${PROVIDERS[P]} models found`; }
      catch (e) { msg = String(e.message || e).slice(0, 90); }
      break;
    case "aimodel":
      if (PROVIDERS[m.p] && m.v) { aiSettings.model = aiSettings.model || {}; aiSettings.model[m.p] = m.v; msg = `${PROVIDERS[m.p]} now uses ${m.v}`; }
      break;
    case "aitest": {
      const t0 = Date.now();
      try {
        await aiCall("Reply with the single word OK.", "Connection test.", 10, "test", P);
        msg = `${PROVIDERS[P]} works — ${modelFor(P)} answered in ${((Date.now() - t0) / 1000).toFixed(1)} s`;
      } catch (e) { msg = `${PROVIDERS[P]} test failed: ${String(e.message || e).slice(0, 80)}`; }
      break;
    }
    case "usagereset": resetUsage(); msg = "Usage counters reset"; break;
    case "aitoggle": aiSettings.ai = !aiSettings.ai; break;
  }
  saveAiSettings();
  return msg;
}

// What the page gets. Keys appear only masked.
function aiClientState() {
  return {
    provider: aiSettings.aiProvider,
    keys:  Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, maskKey(keyFor(p))])),
    model: Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, modelFor(p)])),
    models: aiSettings.models || {}, usage, today: aiDayKey(),
    ai: aiSettings.ai, hasKey: !!aiKey(),
  };
}
// One-line status for the app's Settings row: "Claude — claude-haiku-5-5 — 12.4k tokens used".
function aiStatusLine() {
  if (!aiKey()) return "";
  const P = usage.p[aiSettings.aiProvider];
  return `${PROVIDERS[aiSettings.aiProvider]} — ${modelFor(aiSettings.aiProvider)}` +
    (P && P.calls ? ` — ${aiFmtN(P.in + P.out)} tokens used` : "");
}
const aiFmtN = n => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
// ─────────────── end of AI configuration ───────────────

// ─────────────── AI invitation (app-blueprints · ai-invitation) ───────────────
// When it may appear. Its state lives in settings.json as settings.aiInvite (no UI of its own).
const INVITE_DAY = 864e5;
const INVITE_GAP = 3;          // days between invitations (about twice a week)
const INVITE_GAP_SLOW = 7;     // days between invitations after the 4th "Later"
function aiInviteDue(now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (aiKey()) return false;   // a key means AI is on: nothing to invite to
  if (s.off) return false;     // "Don't remind me again"
  return now >= (s.next || 0); // from the very first launch (right after install), then at most every 3 days
}
// Removing the last key turns AI off: invite again from the next launch (called in the "airm" action).
function aiInviteKeyRemoved() {
  if (aiKey()) return;
  const s = settings.aiInvite || (settings.aiInvite = {});
  s.next = 0; saveSettings();
}
// The page reports what happened: "shown", "open", "later" or "never".
function aiInviteNote(what, now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (what === "shown") { s.shown = (s.shown || 0) + 1; s.next = now + INVITE_GAP * INVITE_DAY; }
  else if (what === "later") { s.later = (s.later || 0) + 1; s.next = now + (s.later >= 4 ? INVITE_GAP_SLOW : INVITE_GAP) * INVITE_DAY; }
  else if (what === "never") s.off = true;
  else return;   // "open": the AI sheet takes over; "shown" already set the next date
  saveSettings();
}
// One offer per launch, and an update wins: called once the update check has settled (bootApp).
function inviteIfDue() {
  if (!pendingUpdate && aiInviteDue()) js(`window.__aiInvite && window.__aiInvite(${JSON.stringify(AI_INVITE)})`);
}
// ─────────────── end of AI invitation ───────────────

// ---------------------------------------------------------------- AI coach
// The web UI builds the prompt and JSON schema; the request goes through aiCall, so keys never leave Scriptable.
async function aiCoach(p) {
  if (!aiKey()) return { needKey: true };
  const provider = aiSettings.aiProvider;
  const system = `${p.instructions}\n\nReply with JSON only, no other text, matching this JSON schema:\n${JSON.stringify(p.schema)}`;
  const text = await aiCall(system, p.input, 4000, p.name || "other");
  try {
    return { data: parseJSON(text), by: PROVIDERS[provider] };
  } catch (e) {
    throw new Error("The AI answer could not be read. Try again.");
  }
}

// ───────── Widget ─────────
// Shared widget frame (github.com/gadominas/app-blueprints › blueprints/widgets.md).
// An app changes only WIDGET and widgetModel(); everything below WB is the same in every app.
const WIDGET = {
  name: ['Go2', 'F', 'Gym'],              // as on the launch screen: plain part, highlighted part, optional rest
  accent: '#A3E635',                      // the logo's focal colour (the launch screen's --sp-accent)
  icon: REPO_RAW + 'docs/icon-1024.png',  // the app icon, cached on the phone after the first fetch
  words: { open: 'Tap to open', nothing: 'Nothing to show yet.', updated: 'Updated', yesterday: 'yesterday' },   // in the app's language
};
// Brand colours, the same in every app and in light and dark mode: the logo tile's ground and lines.
const WB = { ground: '#0E1116', raised: '#171B22', ink: '#F6F7F9', ink2: '#C9CED6', muted: '#9AA3AE', good: '#2DD4BF', warn: '#FBBF24' };
const wfm = FileManager.local();
const wPath = (n) => wfm.joinPath(wfm.documentsDirectory(), APP_ID + '-' + n);

// What the widget shows is saved by the app and only read by the widget: fast, offline, no sign-in.
function saveWidget(data) {
  try { wfm.writeString(wPath('widget.json'), JSON.stringify(Object.assign({}, data, { at: Date.now() }))); }
  catch (e) { console.log('Widget: not saved: ' + e); }
}
function readWidget() {
  try { const p = wPath('widget.json'); return wfm.fileExists(p) ? JSON.parse(wfm.readString(p)) : null; }
  catch (e) { return null; }
}

// Tones: ink, soft, muted, accent, good, warn, or a hex colour.
const wColor = (c, a = 1) => {
  const k = c === 'soft' ? 'ink2' : c;
  return new Color(k === 'accent' ? WIDGET.accent : (WB[k] || k), a);
};
// Rounded system fonts, falling back to the plain system font on older Scriptable versions.
function wFont(weight, size) {
  const name = { bold: 'boldRoundedSystemFont', semi: 'semiboldRoundedSystemFont', med: 'mediumRoundedSystemFont' }[weight] || 'regularRoundedSystemFont';
  if (typeof Font[name] === 'function') return Font[name](size);
  return weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semi' ? Font.semiboldSystemFont(size) : weight === 'med' ? Font.mediumSystemFont(size) : Font.systemFont(size);
}
function wText(stack, s, size, weight, tone, lines = 1) {
  const t = stack.addText(String(s));
  t.font = wFont(weight, size);
  t.textColor = wColor(tone);
  t.lineLimit = lines;
  if (lines === 1) t.minimumScaleFactor = 0.75;
  return t;
}
function wWhen(ts) {
  const d = new Date(ts), now = new Date(), f = new DateFormatter();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ago = Math.round((day(now) - day(d)) / 864e5);
  if (ago === 1) return WIDGET.words.yesterday;
  f.dateFormat = ago === 0 ? 'HH:mm' : 'd MMM';
  return f.string(d);
}

// The app's logo tile, from the repository's icon, cached per app version; a monogram until then.
async function widgetIcon() {
  const p = wPath('widget-icon-' + VERSION + '.png');
  try {
    if (wfm.fileExists(p)) return wfm.readImage(p);
    const r = new Request(WIDGET.icon);
    r.timeoutInterval = 8;
    const dc = new DrawContext();
    dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
    dc.drawImageInRect(await r.loadImage(), new Rect(0, 0, 96, 96));
    const img = dc.getImage();
    const dir = wfm.documentsDirectory();
    wfm.listContents(dir).filter((f) => f.startsWith(APP_ID + '-widget-icon-')).forEach((f) => { try { wfm.remove(wfm.joinPath(dir, f)); } catch (e) {} });
    wfm.writeImage(p, img);
    return img;
  } catch (e) {
    return widgetMonogram();
  }
}
function widgetMonogram() {
  const dc = new DrawContext();
  dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
  dc.setFillColor(wColor('raised')); dc.fillRect(new Rect(0, 0, 96, 96));
  dc.setFont(wFont('bold', 54)); dc.setTextColor(wColor('accent')); dc.setTextAlignedCenter();
  dc.drawTextInRect(WIDGET.name.join('').charAt(0), new Rect(0, 14, 96, 70));
  return dc.getImage();
}

// Rows that fit: a line counts 1, a sub line 0.8; medium holds 5.5 (3 rows at most), large 12 (6 at most).
function wFit(rows, budget, max) {
  const out = [];
  let used = 0;
  for (const r of rows || []) {
    const n = (r.lines || 1) + (r.sub ? 0.8 : 0);
    if (out.length >= max || used + n > budget + 1e-9) break;   // 1e-9: 3 + 5 × 1.8 must still fit in 12
    used += n;
    out.push(r);
  }
  return out;
}
function wRows(stack, rows) {
  rows.forEach((r, i) => {
    if (i) stack.addSpacer(5);
    const row = stack.addStack();
    row.topAlignContent(); row.spacing = 6;
    if (r.url) row.url = r.url;
    if (r.icon) { const ic = row.addStack(); ic.size = new Size(15, 0); wText(ic, r.icon, 11.5, 'reg', 'ink'); }
    const tx = row.addStack();
    tx.layoutVertically();
    wText(tx, r.text, 12.5, r.lines ? 'reg' : 'med', r.tone || (r.lines ? 'soft' : 'ink'), r.lines || 1);
    if (r.sub) wText(tx, r.sub, 11, 'reg', 'muted');
  });
}

async function renderWidget(m) {
  const fam = config.widgetFamily || 'medium';
  const w = new ListWidget();
  w.url = m.url || URLScheme.forRunningScript();
  w.refreshAfterDate = new Date(Date.now() + cfg('widgetRefreshMin') * 60e3);
  if (fam.startsWith('accessory')) return renderAccessory(w, fam, m);
  const small = fam === 'small', medium = fam === 'medium', large = !small && !medium;
  const g = new LinearGradient();
  g.colors = [wColor('raised'), wColor('ground')]; g.locations = [0, 1];
  g.startPoint = new Point(0, 0); g.endPoint = new Point(0, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 14, 14, 14);

  // 1. Header: logo tile, name (highlighted part in the accent), badge
  const hd = w.addStack();
  hd.centerAlignContent();
  const icon = hd.addImage(await widgetIcon());
  const is = small ? 18 : 20;
  icon.imageSize = new Size(is, is); icon.cornerRadius = is * 0.225;
  hd.addSpacer(6);
  WIDGET.name.forEach((part, i) => {
    if (!part) return;
    const t = hd.addText(part);
    t.font = wFont('bold', small ? 13 : 14); t.textColor = wColor(i === 1 ? 'accent' : 'ink'); t.lineLimit = 1;
  });
  hd.addSpacer();
  if (m.badge && !small) {
    const b = hd.addStack();
    b.setPadding(2, 7, 2, 7); b.cornerRadius = 8;
    b.backgroundColor = wColor(m.badgeTone || 'accent', 0.16);
    wText(b, m.badge, 11.5, 'semi', m.badgeTone || 'accent');
  }
  w.addSpacer(small ? 8 : 10);

  // Empty state: what to do next, never an error
  if (m.empty) {
    wText(w, m.empty, 13, 'semi', 'soft', 3);
    w.addSpacer();
    wText(w, m.footer || WIDGET.words.open, 11, 'reg', 'muted');
    Script.setWidget(w);
    return;
  }

  // 2. Hero: kicker, then a big value with its caption, or a title with its caption
  const body = w.addStack();
  body.topAlignContent();
  const left = body.addStack();
  left.layoutVertically();
  if (medium) left.size = new Size(136, 0);
  if (m.kicker) wText(left, m.kicker, 11, 'semi', m.kickerTone || 'accent');
  if (m.value != null && m.value !== '') {
    wText(left, m.value, small ? 40 : 42, 'bold', m.valueTone || 'ink');
    if (m.caption) wText(left, m.caption, 13, 'semi', 'ink');
  } else {
    if (m.title) wText(left, m.title, small ? 16 : 18, 'bold', 'ink', 2);
    if (m.caption) { left.addSpacer(2); wText(left, m.caption, 12, 'reg', 'soft', 2); }
  }

  // 3. Rows: beside the hero on medium, under it on large, none on small
  const rows = m.rows || [];
  if (medium && wFit(rows, 5.5, 3).length) {
    body.addSpacer(12);
    const right = body.addStack();
    right.layoutVertically();
    wRows(right, wFit(rows, 5.5, 3));
  }
  body.addSpacer();
  if (large && wFit(rows, 12, 6).length) { w.addSpacer(14); wRows(w, wFit(rows, 12, 6)); }

  // 4. Footer: one muted line; amber when the data is stale. Small shows the badge here if there's no footer.
  w.addSpacer();
  const ft = small ? (m.footer || m.badge) : m.footer;
  if (ft) wText(w, (m.stale ? '⟳ ' : '') + ft, 11, 'reg', m.stale ? 'warn' : 'muted');
  Script.setWidget(w);
}

// Lock Screen: iOS tints these, so text only, no colours or logo.
function renderAccessory(w, fam, m) {
  const name = WIDGET.name.join('');
  const a = m.accessory || {};
  const hasValue = m.value != null && m.value !== '';
  const hero = m.empty || (hasValue ? (m.value + ' ' + (m.caption || '')).trim() : (m.title || ''));
  if (fam === 'accessoryInline') {
    w.addText(a.inline || (hero ? name + ': ' + hero : name));
  } else if (fam === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    const c = w.addStack();
    c.layoutVertically(); c.centerAlignContent();
    const gl = c.addText(a.glyph || name.charAt(0)); gl.font = Font.systemFont(11); gl.centerAlignText();
    const v = c.addText(String(a.value != null ? a.value : hasValue ? m.value : '–'));
    v.font = wFont('bold', 20); v.minimumScaleFactor = 0.5; v.centerAlignText();
  } else {
    const lines = [
      [[name, m.badge || m.kicker].filter(Boolean).join(' · '), 'semi', 12],
      [hero, 'bold', 15],
      [m.empty ? '' : a.line3 || (hasValue ? (m.footer || '') : (m.caption || m.footer || '')), 'reg', 12],
    ];
    lines.forEach(([s, wt, size]) => { if (!s) return; const t = w.addText(s); t.font = wFont(wt, size); t.lineLimit = 1; t.minimumScaleFactor = 0.7; });
  }
  Script.setWidget(w);
}

// Widget runs come here and only here: no WebView, Alert or QuickLook may be built or presented.
async function runWidget() {
  const name = WIDGET.name.join('');
  let m = null;
  try { m = await widgetModel(args.widgetParameter || '', config.widgetFamily || 'medium'); }
  catch (e) { console.error('Widget model: ' + e); }
  if (!m) m = { empty: WIDGET.words.nothing };
  try {
    if (m.at && !m.empty && Date.now() - m.at > cfg('widgetStaleMin') * 60e3) {
      m.stale = true;
      m.footer = WIDGET.words.updated + ' ' + wWhen(m.at);
    }
    await renderWidget(m);
  } catch (e) {
    console.error('Widget render: ' + e);
    const w = new ListWidget();
    w.backgroundColor = wColor('ground');
    w.url = URLScheme.forRunningScript();
    wText(w, name, 14, 'bold', 'ink');
    w.addSpacer(4);
    wText(w, WIDGET.words.open, 12, 'reg', 'muted');
    Script.setWidget(w);
  }
}
// ───────── end of Widget ─────────

// ---------------------------------------------------------------- app
// What the page starts from. bootApp() hands it over once loadData() has read the data; buildHTML() never inlines it.
function clientState() {
  return {
    lib: forWeb(lib),
    history,
    draft,
    templates: templates.list,
    body,
    ai: { hasKey: !!aiKey(), bg: aiSettings.ai, autoAnalyze: COACH.autoAnalyze, autoStrava: COACH.autoStrava, stravaMode: settings.stravaMode },
    meta,
    consent,
    version: VERSION,
    look: lookState(),
    cfg: { unit: settings.unit, rest: cfg("restSeconds"), equipment: settings.equipment, disclaimerVersion: DISCLAIMER_VERSION, silentBeep: settings.silentBeep === true, goal: settings.goal || "strength", depth: { progress: settings.depthProgress === "full" ? "full" : "short", body: settings.depthBody === "full" ? "full" : "short" } },
    usageAsk: usageAvailable() && !settings.usageAsked && !settings.shareUsage,
  };
}
// The widget's snapshot (app-blueprints · widgets): on every open, and whenever the workouts or the library change.
// Only from data that was read: a slow start never empties the widget.
const widgetSave = () => { if (dataLoaded) saveWidget(widgetSnapshot(history, libById)); };
let settingsEffect = "";   // what closing Settings must do: "", "library" or "reload"
let pendingUpdate = null;  // the update offered this run, if any
let wv = null;             // the app's window, built in main()
const js = async (code) => {
  try {
    await ev(`${code};0`);
  } catch (e) {
    console.log(`Bridge: ${e}`);
  }
};

// Hands the state to the page: the exercise library in pieces (one huge message can stall WebKit), then window.__boot.
async function handOver() {
  const st = clientState(), list = st.lib;
  st.lib = [];
  for (let i = 0; i < list.length; i += 100) await ev(`window.__parts.push(${J(list.slice(i, i + 100))})`);
  await ev(`window.__boot(${J(st)})`);
}

const REST_NOTE = "go2fgym-rest-over";
async function handle(m) {
  const p = m.payload || {};
  if (AI_ACTIONS.includes(m.type)) {   // AI settings sheet (app-blueprints · ai-configuration)
    const msg = await aiAction(m.type, p);
    await js(`window.__aiState(${J(aiClientState())})`);
    if (msg) await js(`window.__aiToast(${J(msg)})`);
    return;
  }
  switch (m.type) {
    case "rest": {   // end-of-rest sound as an iOS notification: it plays over music instead of stopping it
      try {
        await Notification.removePending([REST_NOTE]);
        await Notification.removeDelivered([REST_NOTE]);
        const at = Number(p.at) || 0;
        if (at > Date.now() + 1000 && settings.restAlert !== false) {
          const n = new Notification();
          n.identifier = REST_NOTE;
          n.threadIdentifier = "go2fgym-rest";
          n.title = "Rest over: GO! 💪";
          n.body = p.next ? `Next: ${String(p.next).slice(0, 100)}` : "Time for your next set.";
          n.sound = "default";
          n.setTriggerDate(new Date(at));
          await n.schedule();
        }
      } catch (e) { startLog("rest notification: " + e); }
      return;
    }
    // Settings (app-blueprints · settings): each change is applied and saved at once; the page gets the fresh state.
    case "settings-get":
    case "set":
    case "equip":
    case "cfg": {
      let effect = "";
      if (m.type === "set" && p.k === "shareUsage") setUsage(p.v === true || p.v === "true" || p.v === "1");   // off also deletes the install ID
      else if (m.type === "set") effect = setSetting(p.k, p.v);
      else if (m.type === "equip") effect = toggleEquipment(p.v);
      else if (m.type === "cfg") { if (p.k === "*") settings.cfg = {}; else setCfg(p.k, p.reset ? null : p.v); }
      if (effect === null) await js(`HG.toast(${J(m.type === "equip" ? "Keep at least one kind of equipment." : "That setting can’t be changed here.")})`);
      else if (effect) settingsEffect = settingsEffect === "reload" || effect === "reload" ? "reload" : effect;
      if (m.type !== "settings-get") saveSettings();
      await js(`HG.onSettings(${J(settingsState())})`);
      break;
    }
    case "settings-done": {   // the sheet closed: rebuild the library or reload the page once, if needed
      const effect = settingsEffect;
      settingsEffect = "";
      if (effect === "library" || effect === "reload") {
        lib = buildLibrary();
        libById = Object.fromEntries(lib.map((e) => [e.id, e]));
        widgetSave();
      }
      if (effect === "reload") { await wv.loadHTML(buildHTML()); await handOver(); }
      else if (effect === "library") await js(`HG.onLibrary(${J(forWeb(lib))},${J(meta)})`);
      break;
    }
    case "update-check": {   // Settings › Check for updates now: clears "Later" and checks at once
      clearUpdateSnooze();
      const was = settings.checkUpdates; settings.checkUpdates = true;
      const u = await checkForUpdate(); settings.checkUpdates = was;
      await js(`HG.onUpdateCheck(${J(u ? `Version ${u.latest} is available` : `You're on the latest version (${VERSION})`)},${!!u})`);
      if (u) { pendingUpdate = u; await js(`window.__showUpdate(${J(u)})`); }
      break;
    }
    case "startlog": {   // Settings › Updates › Start-up log (safe-startup recipe)
      let txt = "";
      try { txt = FileManager.local().readString(LOG_PATH).split("\n").slice(-40).join("\n"); } catch (e) {}
      await js(`HG.onStartLog(${J(txt)})`);
      break;
    }
    case "aiinvite": aiInviteNote(p.v); break;   // AI invitation: shown, open, later or never
    case "usage-consent": setUsage(p.on === "1"); flushUsage(); break;
    case "usage-test": {
      let ok = false, msg = "";
      if (!usageOn()) msg = "Turn on Share anonymous usage first.";
      else { track("usage_test"); const r = await flushUsage(); ok = !!(r && r.ok); msg = usageStatus() || "Nothing was sent."; }
      await js(`HG.onUsageTest(${ok},${J(msg)})`);
      break;
    }
    case "images":
      for (const id of p.ids || []) {
        const ex = libById[id];
        const urls = [];
        if (ex)
          for (const rel of ex.img) {
            const path = imgPath(rel);
            if (fm.fileExists(path)) urls.push(`data:image/jpeg;base64,${Data.fromFile(path).toBase64String()}`);
          }
        await js(`HG.onImages(${J(id)},${J(urls)})`);
      }
      break;
    case "ai": {
      let out;
      try {
        out = await aiCoach(p);
        if (out && out.data && p.name === "workout_plan") track("plan_made", { provider: aiSettings.aiProvider });
        if (out && out.data && p.name === "workout_review") track("review_made", { provider: aiSettings.aiProvider });
      } catch (e) {
        out = { error: String((e && e.message) || e) };
      }
      await js(`HG.onAI(${J(p.rid)},${J(out)})`);
      break;
    }
    case "update-later":
      snoozeUpdate();
      pendingUpdate = null;
      break;
    case "update-now": {
      let ok = false;
      let msg = "";
      try {
        msg = await applyUpdate(pendingUpdate);
        track("app_updated", { from: VERSION, to: (String(msg).match(/[0-9]+\.[0-9]+\.[0-9]+/) || [""])[0] }); flushUsage();
        ok = true;
        pendingUpdate = null;
        clearUpdateSnooze();
      } catch (e) {
        msg = String((e && e.message) || e);
      }
      await js(`HG.onUpdateDone(${ok},${J(msg)})`);
      break;
    }
    case "photo": {   // photo card: straight to the photo picker or camera (no sheet first: iOS can refuse to open
      // the picker while another sheet is still closing), shrink the photo, hand it to the page to decorate
      const pick = () => (p.src === "camera" ? Photos.fromCamera() : Photos.fromLibrary());
      let img = null;
      for (let attempt = 0; attempt < 2 && !img; attempt++) {
        const t0 = Date.now();
        try { img = await pick(); } catch (e) { img = null; }
        if (img || Date.now() - t0 > 800) break;   // a photo, or the user took their time and cancelled
        await new Promise((r) => Timer.schedule(700, false, r));   // refused at once: let iOS settle, try once more
      }
      if (!img) break;
      const b64 = Data.fromJPEG(shrinkPhoto(img, 1600)).toBase64String();
      await js(`HG.photo(${J({ sid: p.sid, b64 })})`);
      break;
    }
    case "sportfact": {   // Wikipedia "On this day": births and events for a date, sports ones only
      const md = String(p.md || "").match(/^(\d{2})\/(\d{2})$/);
      let list = [];
      if (md) {
        const get = async (type) => {
          const r = new Request(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/${type}/${md[1]}/${md[2]}`);
          r.headers = { "Api-User-Agent": "Go2FGym (github.com/gadominas/Go2FGym)", Accept: "application/json" };
          r.timeoutInterval = 12;
          try { return await r.loadJSON(); } catch (e) { return null; }
        };
        const [b, e] = await Promise.all([get("births"), get("events")]);
        list = sportFacts(b && b.births, "born").concat(sportFacts(e && e.events, "event"));
        if (!b && !e) list = null;   // offline or blocked
      }
      await js(`HG.facts(${J({ sid: p.sid, md: p.md, list })})`);
      break;
    }
    case "sky": {   // the sky over a workout: weather at the phone's location around that time, sun height, sunrise and sunset
      const out = { sid: p.sid, ok: false };
      try {
        Location.setAccuracyToThreeKilometers();
        const loc = await Location.current();
        const lat = Math.round(loc.latitude * 100) / 100, lon = Math.round(loc.longitude * 100) / 100;   // ~1 km, only for the weather
        const at = Number(p.at) || Date.now();
        const back = Math.min(92, Math.max(0, Math.ceil((Date.now() - at) / 864e5) + 1));
        const r = new Request(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weather_code,cloud_cover,is_day,snowfall&daily=sunrise,sunset&timezone=auto&timeformat=unixtime&past_days=${back}&forecast_days=1`);
        r.timeoutInterval = 15;
        const w = await r.loadJSON();
        const H = w.hourly, D = w.daily;
        let i = 0, best = Infinity;
        H.time.forEach((t, k) => { const d = Math.abs(t * 1000 - at); if (d < best) { best = d; i = k; } });
        let j = D.time.findIndex((t, k) => at >= t * 1000 && (k === D.time.length - 1 || at < D.time[k + 1] * 1000));
        if (j < 0) j = D.time.length - 1;
        let place = "";
        try { const g = await Location.reverseGeocode(loc.latitude, loc.longitude); place = (g && g[0] && (g[0].locality || g[0].administrativeArea)) || ""; } catch (e) {}
        out.ok = true;
        out.sky = { at, code: H.weather_code[i], temp: H.temperature_2m[i], cloud: H.cloud_cover[i], snow: H.snowfall[i], isDay: H.is_day[i],
          sunrise: D.sunrise[j] * 1000, sunset: D.sunset[j] * 1000, sunElev: Math.round(solarElevation(lat, lon, at) * 10) / 10, north: lat >= 0, place };
      } catch (e) { out.error = String((e && e.message) || e); }
      await js(`HG.sky(${J(out)})`);
      break;
    }
    case "sess-sky": {
      const x = history.sessions.find((y) => y.id === p.sid);
      if (x && p.sky) { x.sky = p.sky; saveHistory(history); }
      break;
    }
    case "photo-save": {
      try {
        const img = Image.fromData(Data.fromBase64String(String(p.b64 || "")));
        if (p.share) await ShareSheet.present([img]);
        else { await Photos.save(img); await js(`HG.toast(${J("Saved to Photos")})`); }
      } catch (e) {
        if (!p.share) await js(`HG.toast(${J("Couldn't save the photo. Allow Scriptable to add photos in Settings › Privacy › Photos.")}, true)`);
      }
      break;
    }
    case "copy":
      Pasteboard.copyString(String(p.text || ""));
      if (["Title", "Description", "Title and description"].includes(p.label)) track("strava_post_copied", { part: p.label === "Title" ? "title" : p.label === "Description" ? "description" : "both" });
      await js(`HG.toast(${J(p.label ? `${p.label} copied` : "Copied")})`);
      break;
    case "accept":
      consent = { version: p.version, acceptedAt: new Date().toISOString() };
      writeJSON(P.consent, consent);
      break;
    case "open":
      if (typeof p.url === "string" && p.url.startsWith("https://")) Safari.open(p.url);
      break;
    case "templates":   // saved workouts: the page sends the whole list after each change
      if (Array.isArray(p.list)) { templates = { version: 1, list: p.list.slice(0, 200) }; writeJSON(P.templates, templates); }
      break;
    case "body":   // the Body tab: profile and last AI report, sent whole after each change
      if (p.body && typeof p.body.profile === "object") { body = { version: 1, profile: p.body.profile, pAt: p.body.pAt || null, report: p.body.report || null, acts: Array.isArray(p.body.acts) ? p.body.acts.slice(0, 1500) : [] }; writeJSON(P.body, body); }
      break;
    case "sess-rpe": {   // how hard a past workout felt, 1–10, for training load
      const x = history.sessions.find((y) => y.id === p.sid);
      const r = Math.round(+p.rpe);
      if (x && r >= 1 && r <= 10) { x.rpe = r; saveHistory(history); }
      break;
    }
    case "sess-template": {   // a past workout saved as a template counts as its first use
      const x = history.sessions.find((y) => y.id === p.sid);
      if (x) { x.templateId = p.tid || undefined; saveHistory(history); }
      break;
    }
    case "draft":
      draft = p.session || null;
      if (draft) writeJSON(P.draft, draft);
      else if (dataLoaded && fm.fileExists(P.draft)) fm.remove(P.draft);
      break;
    case "save": {
      const s = p.session;
      if (!s || !s.id || !Array.isArray(s.entries)) throw new Error("Workout could not be saved: missing data.");
      history.sessions = history.sessions.filter((x) => x.id !== s.id).concat(s);
      saveHistory(history);
      track("workout_finished", { sets: Math.min(999, s.entries.reduce((n, en) => n + ((en && en.sets) || []).length, 0)) });
      widgetSave();
      draft = null;
      if (dataLoaded && fm.fileExists(P.draft)) fm.remove(P.draft);
      await js(`HG.onHistory(${J(history)})`);
      break;
    }
    case "delete":
      history.sessions = history.sessions.filter((x) => x.id !== p.id);
      saveHistory(history);
      widgetSave();
      await js(`HG.onHistory(${J(history)})`);
      break;
    case "export": {
      const csv = toCSV(history);
      let where = "Scriptable's local Go2FGym folder";
      const c = icloudDir();
      try {
        if (c) {
          c.ic.writeString(c.ic.joinPath(c.dir, "history.csv"), csv);
          where = "iCloud Drive › Scriptable › Go2FGym-backup";
        } else fm.writeString(fm.joinPath(ROOT, "history.csv"), csv);
        track("history_exported");
      } catch (e) {
        fm.writeString(fm.joinPath(ROOT, "history.csv"), csv);
      }
      await js(`HG.toast(${J(`history.csv saved to ${where}`)})`);
      try {
        await ShareSheet.present([csv]);
      } catch (e) {
        /* share sheet dismissed */
      }
      break;
    }
    case "sync": {
      meta = await syncLibrary((s) => js(`HG.onSync(${J(s)})`));
      track("library_updated");
      lib = buildLibrary();
      libById = Object.fromEntries(lib.map((e) => [e.id, e]));
      widgetSave();
      await js(`HG.onLibrary(${J(forWeb(lib))},${J(meta)})`);
      break;
    }
  }
}

// The page talks through a message queue: Scriptable collects it every 200 ms while the window is open.
// A page that was running and stops answering (iOS can stop the web page while the app is open) is built again and
// handed its state, at most 3 times per run. Opening itself is covered by the safe start-up recipe (bootApp, __bootNote).
let silent = 0;
let reloads = 0;
let answered = false;
let recovering = false;
async function pump(isOpen) {
  let msgs = [];
  let raw = null;
  try {
    raw = await ev("window.HG ? HG.drain() : null", 5000);
  } catch (e) {
    raw = null;
  }
  if (typeof raw !== "string") {   // no page yet (still booting), or a page that stopped answering
    if (answered && isOpen() && ++silent >= 8 && reloads < 3) {
      silent = 0;
      reloads++;
      recovering = true;
      startLog(`page stopped responding, reload ${reloads}`);
      try {
        await wv.loadHTML(buildHTML());
        await handOver();
        if (pendingUpdate) await js(`window.__showUpdate(${J(pendingUpdate)})`);
      } catch (e) {
        startLog(`reload failed: ${e.message || e}`);
      }
    }
    return;
  }
  answered = true;
  if (recovering) {
    recovering = false;
    startLog(`page running again after ${reloads} reload${reloads > 1 ? "s" : ""}`);
  }
  silent = 0;
  try {
    msgs = JSON.parse(raw || "[]");
  } catch (e) {
    return;
  }
  for (const m of msgs) {
    try {
      await handle(m);
    } catch (e) {
      await js(`HG.onError(${J(String((e && e.message) || e))})`);
    }
  }
}

// The page shell: launch screen, a "Loading your workouts…" placeholder and the app's code. It reads only settings
// (the look); the data comes later through window.__parts and window.__boot (bootApp, handOver).
// Portrait only (app-blueprints · portrait-only 1.0.0), generated from portrait-head.html by tools/portrait-snippet.js.
// Paste above buildHTML() and put ${PORTRAIT_HEAD} in the <head> of every page the app builds, right after the viewport
// <meta> and before any other <style> or <script>. Never edit it by hand: change portrait-head.html and regenerate.
const PORTRAIT_HEAD = [
  "<style>",
  "/* Portrait only (app-blueprints · portrait-only): sideways, <html> turns the other way and stays upright on the phone,",
  "   and <body> becomes the page's scroller inside it, so position:fixed parts (sheets, bars, toasts) stay put while it scrolls.",
  "   --sat --sab --sal --sar: the safe-area insets on the page's own top, bottom, left and right; --pvh --pvw: 1% of the",
  "   page's own height and width. Use them in place of env(safe-area-inset-*) and vh/vw, which follow the glass. */",
  "html{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px);--sal:env(safe-area-inset-left,0px);--sar:env(safe-area-inset-right,0px);--pvh:1vh;--pvw:1vw}",
  "html[data-rot]{width:100vh;height:100vw;overflow:hidden;transform-origin:0 0;--pvh:1vw;--pvw:1vh}",
  "html[data-rot=\"90\"]{transform:rotate(-90deg) translateX(-100%);--sat:env(safe-area-inset-left,0px);--sab:env(safe-area-inset-right,0px);--sal:env(safe-area-inset-bottom,0px);--sar:env(safe-area-inset-top,0px)}",
  "html[data-rot=\"-90\"]{transform:rotate(90deg) translateY(-100%);--sat:env(safe-area-inset-right,0px);--sab:env(safe-area-inset-left,0px);--sal:env(safe-area-inset-top,0px);--sar:env(safe-area-inset-bottom,0px)}",
  "html[data-rot] body{box-sizing:border-box;height:100%;min-height:0;margin:0;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}",
  "</style>",
  "<script>",
  "// Portrait only (app-blueprints · portrait-only). Scriptable can't lock its window's orientation and iOS doesn't let a",
  "// page lock it, so when the phone turns sideways <html> turns the other way (data-rot on <html>, the CSS above) and",
  "// stays upright on the phone, as if rotation were locked. While it's turned, the page still sees a portrait world:",
  "// touch and mouse coordinates, getBoundingClientRect(), elementFromPoint(), innerWidth/innerHeight and the window's",
  "// scrolling (scrollY, scrollTo, scroll events, document.scrollingElement) are all in the upright page's terms, so the",
  "// app's own code needs no changes. Runs first in <head>; ES5, no backticks, no template placeholders.",
  "(function () {",
  "  var W = window, D = document, H = D.documentElement;",
  "  if (W.__portrait) return;",
  "  function desc(o, k) { for (var p = o; p; p = Object.getPrototypeOf(p)) { var d = Object.getOwnPropertyDescriptor(p, k); if (d) return d; } return null; }",
  "  function reader(o, k) { var d = desc(o, k); return !d ? function () { return 0; } : d.get ? function () { return d.get.call(o); } : function () { return d.value; }; }",
  "  function def(o, k, d) { try { d.configurable = true; Object.defineProperty(o, k, d); return true; } catch (e) { return false; } }",
  "  var real = {",
  "    w: reader(W, 'innerWidth'), h: reader(W, 'innerHeight'),",
  "    angle: function () {",
  "      var a = W.screen && screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : (typeof W.orientation === 'number' ? W.orientation : 0);",
  "      return ((a % 360) + 360) % 360;",
  "    }",
  "  };",
  "  var rot = '', pos = 0, busy = false;",
  "  var seGet = (desc(D, 'scrollingElement') || {}).get, stD = desc(Element.prototype, 'scrollTop') || desc(H, 'scrollTop');",
  "  var sX = reader(W, 'scrollX'), sY = reader(W, 'scrollY'), wScrollTo = W.scrollTo, wScrollBy = W.scrollBy;",
  "  function docScroller() { return (seGet && seGet.call(D)) || H; }",
  "  function scroller() { return rot && D.body ? D.body : docScroller(); }",
  "  // a point on the glass → the same point on the upright page, and back",
  "  function pt(x, y) { var w = real.w(), h = real.h(); return rot === '90' ? { x: h - y, y: x } : rot === '-90' ? { x: y, y: w - x } : { x: x, y: y }; }",
  "  function glass(x, y) { var w = real.w(), h = real.h(); return rot === '90' ? { x: y, y: h - x } : rot === '-90' ? { x: w - y, y: x } : { x: x, y: y }; }",
  "  function rect(x, y, w, h) { return W.DOMRect ? new DOMRect(x, y, w, h) : { x: x, y: y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h }; }",
  "",
  "  // touches and clicks arrive in the page's terms",
  "  function turnEvents(proto) {",
  "    if (!proto) return;",
  "    var cx = desc(proto, 'clientX'), cy = desc(proto, 'clientY'), px = desc(proto, 'pageX'), py = desc(proto, 'pageY');",
  "    if (!cx || !cx.get || !cy || !cy.get) return;",
  "    var at = function (e) { return pt(cx.get.call(e), cy.get.call(e)); };",
  "    def(proto, 'clientX', { enumerable: true, get: function () { return rot ? at(this).x : cx.get.call(this); } });",
  "    def(proto, 'clientY', { enumerable: true, get: function () { return rot ? at(this).y : cy.get.call(this); } });",
  "    if (px && px.get) def(proto, 'pageX', { enumerable: true, get: function () { return rot ? at(this).x + D.body.scrollLeft : px.get.call(this); } });",
  "    if (py && py.get) def(proto, 'pageY', { enumerable: true, get: function () { return rot ? at(this).y + D.body.scrollTop : py.get.call(this); } });",
  "  }",
  "  turnEvents(W.MouseEvent && MouseEvent.prototype);",
  "  turnEvents(W.Touch && Touch.prototype);",
  "",
  "  // boxes and hit-testing in the page's terms",
  "  var gbr = Element.prototype.getBoundingClientRect;",
  "  Element.prototype.getBoundingClientRect = function () {",
  "    var r = gbr.apply(this, arguments);",
  "    if (!rot) return r;",
  "    var w = real.w(), h = real.h();",
  "    return rot === '90' ? rect(h - r.bottom, r.left, r.height, r.width) : rect(r.top, w - r.right, r.height, r.width);",
  "  };",
  "  var efp = D.elementFromPoint;",
  "  if (efp) D.elementFromPoint = function (x, y) { if (rot) { var g = glass(x, y); x = g.x; y = g.y; } return efp.call(D, x, y); };",
  "",
  "  // the window's size and scrolling are the page's",
  "  def(W, 'innerWidth', { get: function () { return rot ? real.h() : real.w(); } });",
  "  def(W, 'innerHeight', { get: function () { return rot ? real.w() : real.h(); } });",
  "  def(W, 'scrollY', { get: function () { return rot ? D.body.scrollTop : sY(); } });",
  "  def(W, 'pageYOffset', { get: function () { return rot ? D.body.scrollTop : sY(); } });",
  "  def(W, 'scrollX', { get: function () { return rot ? D.body.scrollLeft : sX(); } });",
  "  def(W, 'pageXOffset', { get: function () { return rot ? D.body.scrollLeft : sX(); } });",
  "  W.scrollTo = W.scroll = function () { return rot ? D.body.scrollTo.apply(D.body, arguments) : wScrollTo.apply(W, arguments); };",
  "  W.scrollBy = function () { return rot ? D.body.scrollBy.apply(D.body, arguments) : wScrollBy.apply(W, arguments); };",
  "  if (seGet) def(D, 'scrollingElement', { get: function () { return scroller(); } });",
  "  if (stD && stD.get) def(H, 'scrollTop', { get: function () { return rot ? D.body.scrollTop : stD.get.call(H); }, set: function (v) { if (rot) D.body.scrollTop = v; else stD.set.call(H, v); } });",
  "",
  "  // the body's scroll is the window's: relay it, and remember where the reader is so a turn keeps the place",
  "  D.addEventListener('scroll', function (e) {",
  "    if (busy) return;",
  "    var s = scroller();",
  "    if ((real.w() > real.h()) === !!rot && (e.target === D || e.target === s)) pos = s.scrollTop;   // not mid-turn",
  "    if (rot && e.target === D.body) { busy = true; try { D.dispatchEvent(new Event('scroll', { bubbles: true })); } catch (x) {} busy = false; }",
  "  }, true);",
  "",
  "  function apply() {",
  "    var a = real.angle(), side = real.w() > real.h() && (a === 90 || a === 270), r = side ? (a === 90 ? '90' : '-90') : '';",
  "    if (r === rot) return;",
  "    var keep = pos;",
  "    rot = r;",
  "    if (r) H.setAttribute('data-rot', r); else H.removeAttribute('data-rot');",
  "    // turned, the window itself must not stay scrolled (it would shift the whole turned page off the glass): the body scrolls",
  "    var put = function () { if (!D.body) return; busy = true; if (rot) { wScrollTo.call(W, 0, 0); D.body.scrollTop = keep; } else wScrollTo.call(W, 0, keep); busy = false; pos = keep; };",
  "    put();",
  "    if (W.requestAnimationFrame) requestAnimationFrame(put);",
  "  }",
  "  W.__portrait = { apply: apply, real: real, rot: function () { return rot; }, scroller: scroller, toPage: pt, toGlass: glass };",
  "  // shared names other blueprints read (pull to refresh): the page's scroll position and a touch's point on the page",
  "  W.__scrollTop = function () { return scroller().scrollTop; };",
  "  W.__touchPoint = function (t) { return { x: t.clientX, y: t.clientY }; };",
  "  apply();",
  "  W.addEventListener('resize', apply);",
  "  W.addEventListener('orientationchange', function () { apply(); setTimeout(apply, 120); });",
  "  if (W.screen && screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', apply);",
  "})();",
  "</script>",
].join('\n');

function buildHTML() {
  const look = lookState();
  return `<!doctype html><html lang="en" data-theme="${look.shown}" data-font="${look.font}" style="--ts:${look.textSize}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
${PORTRAIT_HEAD}
<meta name="color-scheme" content="light dark"><title>Go2FGym</title><style>${CSS}</style></head>
<body class="d-${look.density}">
<div class="splash" id="splash" role="img" aria-label="Go2FGym. Pick. Lift. Log.">
  <div class="spIcon"><svg viewBox="0 0 240 240" aria-hidden="true"><g transform="rotate(-20 120 112)">
    <path class="spDraw" pathLength="100" d="M82 112 H158"></path>
    <rect class="spPop" x="62" y="74" width="22" height="76" rx="8"></rect><rect class="spPop" x="156" y="74" width="22" height="76" rx="8"></rect>
    <rect class="spDetail" x="44" y="90" width="14" height="44" rx="6"></rect><rect class="spDetail" x="182" y="90" width="14" height="44" rx="6"></rect>
  </g>
    <path class="spSweep" d="M50 184 H94 M70 204 H106"></path>
  </svg></div>
  <div class="spWord">Go2<span>F</span>Gym</div>
  <div class="spTag">Pick. Lift. Log.</div>
</div>
<main id="app"><div class="booting" role="status"><span class="busy-dot"></span>Loading your workouts…</div></main>
<div id="rest" hidden><div class="rest-fill"></div><span class="rest-label">Rest</span><span class="rest-time">0:00</span>
<button data-a="rest-add">+30 s</button><button data-a="rest-skip">Skip</button></div>
<div id="sat"></div><button id="last" data-a="last" hidden></button>
<div id="toast" role="status" aria-live="polite"></div><nav id="tabs"></nav>
<script>// Launch screen (app-blueprints · launch-screen 1.0.0): first, self-contained
(function () {
  var sp = document.getElementById("splash");
  if (!sp) return;
  function gone() { sp.classList.add("gone"); sp.setAttribute("aria-hidden", "true"); }
  sp.addEventListener("click", gone);   // tap to skip
  setTimeout(gone, 2900);               // out of the page once the CSS fade is done
})();
// The page goes on screen first; Scriptable hands over the data once it has read it (safe-startup recipe).
window.__parts = [];
window.__bootNote = function (title, detail) {
  var b = document.querySelector(".booting"); if (!b) return;
  b.className = "booting note";
  b.innerHTML = "<b></b><span></span>" + (detail ? "<pre></pre>" : "");
  b.querySelector("b").textContent = title;
  b.querySelector("span").textContent = "Close Go2FGym and open it again. If it keeps happening, run the installer once more.";
  if (detail) b.querySelector("pre").textContent = detail;
};
setTimeout(function () { if (!window.__booted) window.__bootNote("Still loading…"); }, 25000);
document.addEventListener("visibilitychange", function () {   // coming back into view: redraw
  if (document.visibilityState !== "visible") return;
  var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight; d.style.transform = "";
});
window.__boot = function (st) {
  if (window.__booted) return;
  if (!st.lib || !st.lib.length) st.lib = [].concat.apply([], window.__parts);
  window.__parts = [];
  window.__booted = true; window.__INIT = st;
  requestAnimationFrame(function () {   // make WebKit draw again once the data is in (helps if the window came up blank)
    var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight;
    requestAnimationFrame(function () { d.style.transform = ""; });
  });
  (${webApp.toString()})();
};</script></body></html>`;
}

// ---------------------------------------------------------------- web UI (runs inside the WebView)
function webApp() {
  "use strict";
  const BOOT = window.__INIT || {};   // handed over by window.__boot (safe-startup recipe)
  const CFG = BOOT.cfg || { unit: "kg", rest: 90, equipment: [] };
  const UNIT = CFG.unit;

  const GROUPS = [
    { key: "chest", label: "Chest", muscles: ["chest"], plate: "red" },
    { key: "back", label: "Back", muscles: ["lats", "middle back", "lower back", "traps"], plate: "blue" },
    { key: "legs", label: "Legs", muscles: ["quadriceps", "hamstrings", "calves", "adductors", "abductors"], plate: "yellow" },
    { key: "shoulders", label: "Shoulders", muscles: ["shoulders", "neck"], plate: "green" },
    { key: "arms", label: "Arms", muscles: ["biceps", "triceps", "forearms"], plate: "white" },
    { key: "glutes", label: "Glutes", muscles: ["glutes"], plate: "steel" },
    { key: "core", label: "Core", muscles: ["abdominals"], plate: "iron" },
  ];
  const GROUP_OF = {};
  GROUPS.forEach((g) => g.muscles.forEach((m) => (GROUP_OF[m] = g)));
  const TYPES = [
    { key: "strength", label: "Strength", cats: ["strength", "powerlifting"] },
    { key: "stretch", label: "Stretching", cats: ["stretching"] },
    { key: "power", label: "Plyo and cardio", cats: ["plyometrics", "cardio"] },
    { key: "all", label: "All types", cats: null },
  ];
  const EQ_LABEL = {
    "body only": "Bodyweight", dumbbell: "Dumbbell", barbell: "Barbell", kettlebells: "Kettlebell",
    bands: "Bands", "e-z curl bar": "EZ bar", other: "Other", "medicine ball": "Medicine ball",
    "exercise ball": "Exercise ball", "foam roll": "Foam roller",
  };
  const LEVEL = { beginner: 0, intermediate: 1, expert: 2 };
  const ICON = {
    train: '<svg viewBox="0 0 24 24"><path d="M3 10v4M6.5 7v10M17.5 7v10M21 10v4M6.5 12h11"/></svg>',
    workout: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.8M9.5 3h5"/></svg>',
    history: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    progress: '<svg viewBox="0 0 24 24"><path d="M3 20h18M6 16v-4M11 16V8M16 16v-6M20 16V5"/></svg>',
    body: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.6" r="2.3"/><path d="M4.5 9.2l7.5 1.6 7.5-1.6M12 10.8v4.6M12 15.4l-3.2 6M12 15.4l3.2 6"/></svg>',
  };
  const CLUB_URL = "https://www.instagram.com/7amclub__/";
  // Go2FGym logo: the dumbbell on a dark tile (header mark, empty Workout tab, launch screen)
  const LOGO_ART = '<g transform="rotate(-20 120 112)"><path d="M82 112 H158" stroke="#F6F7F9" stroke-width="13" stroke-linecap="round"/><rect x="62" y="74" width="22" height="76" rx="8" fill="#A3E635"/><rect x="156" y="74" width="22" height="76" rx="8" fill="#A3E635"/><rect x="44" y="90" width="14" height="44" rx="6" fill="#F6F7F9"/><rect x="182" y="90" width="14" height="44" rx="6" fill="#F6F7F9"/></g><path d="M50 184 H94 M70 204 H106" stroke="#2DD4BF" stroke-width="7" stroke-linecap="round"/>';
  const LOGO = '<svg viewBox="0 0 240 240" aria-hidden="true">' + LOGO_ART + '</svg>';
  const IDLE_MARK = '<svg class="idleMark" viewBox="0 0 240 240" role="img" aria-label="Go2FGym logo">' + LOGO_ART + '</svg>';
  const TABS = [
    { key: "train", label: "Train" },
    { key: "workout", label: "Workout" },
    { key: "history", label: "History" },
    { key: "progress", label: "Progress" },
    { key: "body", label: "Body" },
  ];

  const S = {
    usageAsk: !!BOOT.usageAsk,   // the one-time question (usage-analytics)
    lib: [], byId: {},
    history: BOOT.history || { sessions: [] },
    meta: BOOT.meta || null,
    tab: "train", trainView: "home", detailId: null,
    groups: new Set(), muscle: "all", eq: "all", type: "strength", q: "",
    session: BOOT.draft || null,
    templates: Array.isArray(BOOT.templates) ? BOOT.templates : [],
    body: BOOT.body && BOOT.body.profile && typeof BOOT.body.profile === "object" ? { profile: BOOT.body.profile, pAt: BOOT.body.pAt || null, report: BOOT.body.report || null, acts: Array.isArray(BOOT.body.acts) ? BOOT.body.acts : [] } : { profile: {}, pAt: null, report: null, acts: [] },
    actForm: null,
    bodyEdit: null,
    depth: { progress: CFG.depth && CFG.depth.progress === "full" ? "full" : "short", body: CFG.depth && CFG.depth.body === "full" ? "full" : "short" },
    imgs: {}, pending: new Set(), queue: new Set(),
    rest: { end: 0, total: 0, beeped: true },
    openSession: null, armed: null, sync: null,
    histView: "calendar", cal: null, stravaMode: {}, focusId: null, reviewIds: new Set(),
    goal: ["run", "sprint", "strength", "look", "bb"].includes(CFG.goal) ? CFG.goal : "strength",
    consent: !!(BOOT.consent && BOOT.consent.version === CFG.disclaimerVersion),
    showDisclaimer: false,
    ai: {
      hasKey: !!(BOOT.ai && BOOT.ai.hasKey), bg: !BOOT.ai || BOOT.ai.bg !== false, auto: !BOOT.ai || BOOT.ai.autoAnalyze !== false,
      autoStrava: !BOOT.ai || BOOT.ai.autoStrava !== false,
      stravaMode: (BOOT.ai && ["serious", "funny", "neutral"].includes(BOOT.ai.stravaMode)) ? BOOT.ai.stravaMode : "funny",
    },
    aiBusy: null, plan: null,
    builder: { groups: [], equipment: [], minutes: 45, intensity: "moderate", note: "" },
    acceptedAt: BOOT.consent ? BOOT.consent.acceptedAt : null,
    scroll: {}, outbox: [],
  };

  const $ = (s) => document.querySelector(s);
  const $app = $("#app");
  const $tabs = $("#tabs");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
  const num = (v) => {
    if (v === "" || v == null) return null;
    const n = parseFloat(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  };
  const fmtNum = (n) => (Math.round(n * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const day = (iso) => new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const minutesBetween = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 60000));
  const elapsed = (start) => `${minutesBetween(start, new Date())} min`;
  const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const send = (type, payload) => S.outbox.push({ type, payload });
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  function setLib(lib) {
    S.lib = lib || [];
    S.byId = {};
    S.lib.forEach((e) => (S.byId[e.id] = e));
  }

  // ------------------------------------------------ toast
  let toastT = null;
  function toast(msg, isError) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = `show${isError ? " err" : ""}`;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.className = ""), isError ? 5000 : 2200);
  }

  // ------------------------------------------------ audio (rest timer)
  // Go2FGym never plays audio itself. In Scriptable's web view, starting any Web Audio or media stops music from
  // other apps (Spotify, YouTube, podcasts), whatever the page asks for. The end-of-rest sound is an iOS
  // notification instead (scheduled by the script): notification sounds play over music without stopping it.
  function unlockAudio() {}
  function releaseAudio() {}
  function beep() {}
  function audioOff() {}
  function audioOffSoon() {}
  let restSound = false;
  const silentBeepOn = () => false;
  // Tell the script when the current rest ends (0 = no rest), so it can schedule or cancel the notification.
  function restNotify() {
    const tg = S.rest.end && typeof showTarget === "function" && S.session ? showTarget() : null;
    send("rest", { at: S.rest.end || 0, next: tg ? `${tg.en.name}, set ${tg.si + 1}` : "" });
  }

  // ------------------------------------------------ history helpers
  const sessionsDesc = () => [...S.history.sessions].sort((a, b) => b.start.localeCompare(a.start));
  function lastSets(id) {
    for (const s of sessionsDesc()) {
      const en = s.entries.find((x) => x.id === id);
      if (en && en.sets.length) return { date: s.start, sets: en.sets };
    }
    return null;
  }
  function fmtSet(x) {
    return x.w ? `${x.r} reps at ${fmtNum(x.w)} ${UNIT}` : `${x.r} reps`;
  }
  function fmtSets(sets) {
    const same = sets.every((x) => x.w === sets[0].w && x.r === sets[0].r);
    if (same) return sets.length > 1 ? `${sets.length} × ${fmtSet(sets[0])}` : fmtSet(sets[0]);
    return sets.map((x) => (x.w ? `${fmtNum(x.w)} ${UNIT} × ${x.r}` : `${x.r}`)).join(", ");
  }
  const e1rm = (x) => (x.w ? x.w * (1 + x.r / 30) : x.r);
  function volume(entries) {
    let v = 0, n = 0;
    entries.forEach((en) => en.sets.forEach((x) => { n++; if (x.w && x.r) v += x.w * x.r; }));
    return { v, n };
  }
  function trendFor(id) {
    const pts = [];
    [...S.history.sessions].sort((a, b) => a.start.localeCompare(b.start)).forEach((s) => {
      const en = s.entries.find((x) => x.id === id);
      if (en && en.sets.length) pts.push({ d: s.start, v: Math.max(...en.sets.map(e1rm)), w: en.sets.some((x) => x.w) });
    });
    if (pts.length < 2) return "";
    const W = 300, H = 70, pad = 6;
    const vs = pts.map((p) => p.v);
    const lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
    const xy = pts.map((p, i) => [pad + (i * (W - 2 * pad)) / (pts.length - 1), H - pad - ((p.v - lo) * (H - 2 * pad)) / span]);
    const last = pts[pts.length - 1];
    const label = last.w ? `Estimated one-rep max, now ${fmtNum(Math.round(last.v * 10) / 10)} ${UNIT}` : `Best set, now ${Math.round(last.v)} reps`;
    return `<h2>Progress</h2><p class="muted small">${esc(label)} across ${pts.length} workouts.</p>
      <svg class="trend" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${xy.map((p) => p.join(",")).join(" ")}"/>
      ${xy.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3"/>`).join("")}</svg>`;
  }

  // ------------------------------------------------ session
  function ensureSession() {
    if (!S.session) S.session = { id: uid(), start: new Date().toISOString(), groups: [...S.groups], entries: [] };
    return S.session;
  }
  const inSession = (id) => !!(S.session && S.session.entries.some((x) => x.id === id));
  function addToSession(id) {
    const ex = S.byId[id];
    if (!ex) return;
    const s = ensureSession();
    if (s.entries.some((x) => x.id === id)) return;
    const last = lastSets(id);
    const sets = last
      ? last.sets.map((x) => ({ w: x.w, r: x.r, done: false }))
      : [{ w: null, r: null, done: false }];
    s.entries.push({ id, name: ex.n, sets });
    ex.pm.forEach((m) => {
      const g = GROUP_OF[m];
      if (g && !s.groups.includes(g.key)) s.groups.push(g.key);
    });
    saveDraft();
  }
  let draftT = null;
  function saveDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(() => send("draft", { session: S.session }), 400);
  }
  function startRest(seconds, activity) {
    const secs = seconds || CFG.rest;
    S.rest = { end: Date.now() + secs * 1000, total: secs, beeped: false, label: activity || "" };
    restNotify();   // the end-of-rest sound is an iOS notification; it never stops other apps' audio
    const lbl = $("#rest .rest-label");   // a between-sets activity replaces the word "Rest"
    if (lbl) { lbl.textContent = activity ? `🏃 ${activity}` : "Rest"; lbl.classList.toggle("act", !!activity); }
    tick();
  }
  function finish() {
    const s = S.session;
    if (!s) return;
    const entries = s.entries
      .map((en) => ({ id: en.id, name: en.name, sets: en.sets.filter((x) => x.r > 0).map((x) => ({ w: x.w, r: x.r })) }))
      .filter((en) => en.sets.length);
    if (!entries.length) return toast("Enter reps for at least one set first.", true);
    const done = { id: s.id, start: s.start, end: new Date().toISOString(), groups: s.groups, entries };
    if (s.title) done.title = s.title;
    if (s.templateId) done.templateId = s.templateId;
    S.history.sessions = S.history.sessions.filter((x) => x.id !== done.id).concat(done);
    clearTimeout(draftT);
    send("save", { session: done });
    S.session = null;
    S.rest.end = 0;
    restNotify();
    S.tab = "history";
    S.openSession = done.id;
    focusDay(done.start);
    render();
    if (S.ai.hasKey && S.ai.bg && (S.ai.auto || S.ai.autoStrava)) {
      toast(S.ai.auto ? "Workout saved. Your AI coach is reviewing it…" : "Workout saved");
      (async () => {
        if (S.ai.auto) await analyze(done.id);
        if (S.ai.autoStrava && S.ai.hasKey) await stravaPost(done.id, S.ai.stravaMode);
      })();
    } else toast("Workout saved");
  }

  // ------------------------------------------------ images
  let flushT = null;
  function want(id) {
    const e = S.byId[id];
    if (!e || !e.has || S.imgs[id] || S.pending.has(id)) return;
    S.queue.add(id);
    clearTimeout(flushT);
    flushT = setTimeout(flushImages, 120);
  }
  function flushImages() {
    const ids = [...S.queue].slice(0, 12);
    ids.forEach((id) => { S.queue.delete(id); S.pending.add(id); });
    if (ids.length) send("images", { ids });
    if (S.queue.size) flushT = setTimeout(flushImages, 400);
  }
  function paintImages(id) {
    const arr = S.imgs[id];
    if (!arr) return;
    document.querySelectorAll("img[data-img]").forEach((img) => {
      if (img.dataset.img !== id) return;
      const src = arr[+img.dataset.f] || arr[0];
      if (src && img.getAttribute("src") !== src) img.src = src;
      img.hidden = false;
    });
  }
  function imgTag(id, f, cls) {
    const arr = S.imgs[id];
    const src = arr && (arr[f] || arr[0]);
    return `<img${cls ? ` class="${cls}"` : ""} data-img="${esc(id)}" data-f="${f}" alt="" ${src ? `src="${src}"` : "hidden"}>`;
  }
  let io = null;
  function observeThumbs() {
    if (io) io.disconnect();
    const els = document.querySelectorAll(".thumb[data-id]");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => want(el.dataset.id));
    io = new IntersectionObserver(
      (es) => es.forEach((en) => { if (en.isIntersecting) { want(en.target.dataset.id); io.unobserve(en.target); } }),
      { rootMargin: "400px" }
    );
    els.forEach((el) => { if (!S.imgs[el.dataset.id]) io.observe(el); });
  }

// ── AI settings sheet (app-blueprints · ai-configuration) ──
  // Opened with window.__aiOpen(); the Scriptable side pushes state with window.__aiState(state).
  var AIS=null, aiIsOpen=false, aiArmed=null, aiLoading={};
  var AI_PN={ anthropic:'Claude', openai:'OpenAI' };
  var AI_FEAT={"workout_plan": "Workout plans", "workout_review": "Workout reviews", "strava_post": "Strava posts", "test": "Connection tests", "other": "Other"};
  var AI_JOBS=[{"title": "Coach after each workout", "text": "When you finish a workout, the AI coach reviews it and writes a Strava post. About two requests per workout."}];
  function aiSend(act,data){ send(act,data); }
  function aiEsc(t){ var d=document.createElement('div'); d.textContent=String(t==null?'':t); return d.innerHTML; }
  function aiFmtN(n){ return n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1)+'k':String(n); }
  function aiRel(t){ var s=Math.max(0,Math.round((Date.now()-t)/1000)); if(s<60) return 'just now'; if(s<3600) return Math.round(s/60)+' min ago'; if(s<86400) return Math.round(s/3600)+' h ago'; return Math.round(s/86400)+' d ago'; }
  function aiDayStr(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function aiArm(k){ aiArmed=k; renderAI(); setTimeout(function(){ if(aiArmed===k){ aiArmed=null; renderAI(); } },3500); }
  function aiSheet(){
    var el=document.getElementById('aisheet');
    if(!el){
      el=document.createElement('div'); el.id='aisheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','AI settings');
      document.body.appendChild(el);
      el.addEventListener('click',aiClick);
      el.addEventListener('change',function(e){ e.stopPropagation(); if(e.target.classList.contains('modelsel')) aiSend('aimodel',{p:e.target.getAttribute('data-p'),v:e.target.value}); });
    }
    return el;
  }
  window.__aiOpen=function(){ aiIsOpen=true; renderAI(); aiSend('aistate',{}); };
  window.__aiState=function(s){ AIS=s; aiLoading={}; renderAI(); if(typeof window.__aiChanged==='function') window.__aiChanged(s); };
  window.__aiToast=function(t){
    if(!t) return; if(typeof toast==='function') return toast(t);
    var el=document.getElementById('aitoast'); if(!el){ el=document.createElement('div'); el.id='aitoast'; el.setAttribute('aria-live','polite'); document.body.appendChild(el); }
    el.textContent=t; el.classList.add('on'); clearTimeout(el.tm); el.tm=setTimeout(function(){ el.classList.remove('on'); },2600);
  };
  function aiUsageBlock(p,P){
    var days=[], now=new Date(), i;
    for(i=13;i>=0;i--){ var d=new Date(now); d.setDate(d.getDate()-i); days.push(aiDayStr(d)); }
    var tot=function(k){ var x=P.days[k]; return x?x.in+x.out:0; };
    var max=Math.max.apply(null,[1].concat(days.map(tot))), month=AIS.today.slice(0,7);
    var monthTot=Object.keys(P.days).filter(function(k){ return k.indexOf(month)===0; }).reduce(function(n,k){ return n+P.days[k].in+P.days[k].out; },0);
    var rows=function(obj,label){ return Object.keys(obj).sort(function(a,b){ return (obj[b].in+obj[b].out)-(obj[a].in+obj[a].out); }).map(function(k){ var x=obj[k];
      return '<tr><td>'+aiEsc(label(k))+'</td><td>'+x.calls+'</td><td>'+aiFmtN(x.in)+'</td><td>'+aiFmtN(x.out)+'</td></tr>'; }).join(''); };
    return '<div class="ucard"><div class="aic-h"><b>'+AI_PN[p]+'</b><span class="muted small">'+P.calls+' request'+(P.calls===1?'':'s')+'</span></div>'+
      '<div class="ustat"><div><b>'+aiFmtN(P.in+P.out)+'</b><small>total tokens</small></div><div><b>'+aiFmtN(P.in)+'</b><small>input</small></div><div><b>'+aiFmtN(P.out)+'</b><small>output</small></div></div>'+
      '<p class="note">Today '+aiFmtN(tot(AIS.today))+' tokens — this month '+aiFmtN(monthTot)+' tokens</p>'+
      '<div class="ubars" aria-label="Tokens per day, last 14 days">'+days.map(function(k){ var v=tot(k); return '<span style="height:'+Math.max(v?6:2,v/max*100)+'%" class="'+(v?'':'zero')+'" title="'+k+': '+v+' tokens"></span>'; }).join('')+'</div>'+
      '<div class="ubars-l"><span>2 weeks ago</span><span>Today</span></div>'+
      '<table class="utab"><tr><th>Feature</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.features,function(k){ return AI_FEAT[k]||k; })+'</table>'+
      '<table class="utab"><tr><th>Model</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.models,function(k){ return k; })+'</table></div>';
  }
  function renderAI(){
    var el=aiSheet(), keep=el.scrollTop;
    el.classList.toggle('open',aiIsOpen);
    if(!aiIsOpen) return;
    if(!AIS){ el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body"><p class="muted pad">Loading…</p></div>'; return; }
    var A=AIS;
    var card=function(p){
      var key=A.keys[p], ml=(A.models[p]||{}).list||[], cur=A.model[p];
      var opts=ml.some(function(m){ return m.id===cur; })?ml:[{id:cur,name:cur}].concat(ml);   // keep the chosen model visible
      return '<div class="aicard '+(A.provider===p?'active':'')+'">'+
        '<div class="aic-h"><b>'+AI_PN[p]+'</b>'+(A.provider===p?'<span class="badge-ai">In use</span>':key?'<button class="sm" data-aiact="aiprov" data-v="'+p+'">Use '+AI_PN[p]+'</button>':'')+'</div>'+
        '<div class="aic-row"><span class="lbl">API key</span>'+(key?'<code>'+aiEsc(key)+'</code>':'<span class="muted">Not set</span>')+'</div>'+
        '<div class="aic-btns"><button class="sm '+(key?'':'primary')+'" data-aiact="aikey" data-v="'+p+'">'+(key?'Change key':'Add key')+'</button>'+
          (key?'<button class="sm" data-aiact="aitest" data-v="'+p+'">Test connection</button><button class="sm danger '+(aiArmed==='rm'+p?'armed':'')+'" data-aiact="airm" data-v="'+p+'">'+(aiArmed==='rm'+p?'Confirm':'Remove')+'</button>':'')+'</div>'+
        '<label class="aic-row lbl" for="ms-'+p+'">Model</label>'+
        '<select id="ms-'+p+'" class="modelsel" data-p="'+p+'">'+opts.map(function(m){ return '<option value="'+aiEsc(m.id)+'" '+(m.id===cur?'selected':'')+'>'+aiEsc(m.name)+(m.name!==m.id?' — '+aiEsc(m.id):'')+'</option>'; }).join('')+'</select>'+
        '<div class="aic-btns"><button class="sm" data-aiact="aimodels" data-v="'+p+'" '+(key&&!aiLoading[p]?'':'disabled')+'>'+(aiLoading[p]?'Loading…':ml.length?'Refresh model list':'Load my models')+'</button>'+
          '<span class="note">'+(ml.length?ml.length+' models, updated '+aiRel(A.models[p].at):key?'Loads the models your key can use':'Add a key to load models')+'</span></div>'+
      '</div>';
    };
    var order=A.provider==='openai'?['openai','anthropic']:['anthropic','openai'];
    var used=Object.keys(A.usage.p).filter(function(p){ return A.usage.p[p].calls; });
    var jobs=AI_JOBS.length?AI_JOBS.map(function(j){
        return '<div class="srow"><div class="grow"><b>'+aiEsc(j.title)+'</b><small class="muted">'+aiEsc(j.text)+'</small></div>'+
          '<button class="switch '+(A.ai?'on':'')+'" data-aiact="aitoggle" aria-label="'+aiEsc(j.title)+'"></button></div>'; }).join('')
      :'<p class="muted pad"></p>';
    el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body">'+
      '<p class="hint">Keys stay in this iPhone’s Keychain. Only the provider marked “In use” is called.</p>'+
      order.map(card).join('')+
      '<h3 class="sec">What AI does</h3>'+jobs+
      '<h3 class="sec">Token usage</h3>'+
      (used.length?used.map(function(p){ return aiUsageBlock(p,A.usage.p[p]); }).join(''):'<p class="muted pad">No AI requests yet.</p>')+
      (used.length?'<div class="aic-btns"><span class="note">Counting since '+new Date(A.usage.since).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})+'</span>'+
        '<button class="sm danger '+(aiArmed==='reset'?'armed':'')+'" data-aiact="usagereset">'+(aiArmed==='reset'?'Confirm reset':'Reset counters')+'</button></div>':'')+
    '</div>';
    el.scrollTop=keep;   // re-renders must not jump the user back to the top
  }
  function aiClick(e){
    e.stopPropagation();   // the sheet's taps never reach the app's own click handler
    if(e.target.closest('select, option, input, textarea')) return;
    var t=e.target.closest('[data-aiact]'); if(!t||t.disabled) return;
    var act=t.getAttribute('data-aiact'), v=t.getAttribute('data-v');
    if(act==='aiclose'){ aiIsOpen=false; aiArmed=null; renderAI(); return; }
    if(act==='aikey'||act==='aitest'||act==='aiprov'||act==='aitoggle'){ if(act==='aitest') window.__aiToast('Testing '+AI_PN[v]+'…'); aiSend(act,{v:v}); return; }
    if(act==='aimodels'){ aiLoading[v]=1; renderAI(); aiSend('aimodels',{v:v}); return; }
    if(act==='airm'){ if(aiArmed==='rm'+v){ aiArmed=null; aiSend('airm',{v:v}); } else aiArm('rm'+v); return; }
    if(act==='usagereset'){ if(aiArmed==='reset'){ aiArmed=null; aiSend('usagereset',{}); } else aiArm('reset'); return; }
  }
  // Keys and the background switch changed in AI settings apply straight away.
  window.__aiChanged = (s) => {
    const changed = S.ai.hasKey !== s.hasKey || S.ai.bg !== s.ai;
    S.ai.hasKey = s.hasKey;
    S.ai.bg = s.ai;
    if (!s.hasKey && (S.trainView === "ai" || S.trainView === "plan") && !S.plan) S.trainView = "home";
    if (changed) render();
    const st = document.getElementById("s-aistatus"), P = s.usage.p[s.provider];   // the AI settings row in Settings
    if (st) st.textContent = s.hasKey ? `${AI_PN[s.provider]} — ${s.model[s.provider]}${P && P.calls ? ` — ${aiFmtN(P.in + P.out)} tokens used` : ""}` : "Add a Claude or OpenAI key for the AI coach";
  };

  // The in-app updates blueprint's name for the update hook (HG.showUpdate stays for older callers).
  window.__showUpdate = (u) => HG.showUpdate(u);

  // ── AI invitation (app-blueprints · ai-invitation) ── ES5, no backticks, as in the blueprint.
  window.__aiInvite = function (c) {
    var tries = 0;
    (function wait() {
      // Never over the launch screen, another sheet (or the exercise preview), or a task the app says can't be interrupted.
      var busy = document.querySelector("#splash:not(.gone)") || document.getElementById("upd") || document.getElementById("aiinv") ||
        document.querySelector(".sheet.open, #cfgsheet.open, #aisheet.open, #pv") || (window.canInvite && !window.canInvite());
      if (busy) { if (++tries < 40) setTimeout(wait, 500); return; }   // gives up after 20 s; it comes back another day
      setTimeout(function () { if (!document.getElementById("aiinv")) showInvite(c); }, 600);
    })();
  };
  function escI(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
  function showInvite(c) {
    var el = document.createElement("div");
    el.id = "aiinv";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "aiinv-t");
    el.innerHTML = '<div class="aiinv-card">' +
      '<div class="aiinv-spark" aria-hidden="true">✦</div>' +
      '<h2 id="aiinv-t">' + escI(c.title) + '</h2>' +
      '<p class="aiinv-lead">Add an AI key and these switch on:</p>' +
      '<ul class="aiinv-perks">' + c.perks.slice(0, 3).map(function (p, i) {
        return '<li style="--i:' + i + '"><span class="aiinv-ico" aria-hidden="true">' + escI(p.icon) + '</span>' + escI(p.text) + '</li>';
      }).join("") + '</ul>' +
      '<ol class="aiinv-steps"><li>Get a key from Claude or OpenAI</li><li>Paste it in AI settings</li><li>That’s it: these turn on at once</li></ol>' +
      '<button class="aiinv-go" data-inv="open">Turn on AI</button>' +
      '<div class="aiinv-row"><button class="aiinv-later" data-inv="later">Later</button>' +
      '<button class="aiinv-never" data-inv="never">Don’t remind me again</button></div></div>';
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-inv]") : null;
      if (!b && e.target !== el) return;      // taps inside the card do nothing
      closeInvite(b ? b.dataset.inv : "later");   // a tap on the dimmed backdrop counts as Later
    });
    document.body.appendChild(el);
    send("aiinvite", { v: "shown" });
    var go = el.querySelector(".aiinv-go"); if (go && go.focus) go.focus();
  }
  function closeInvite(what) {
    var el = document.getElementById("aiinv"); if (!el || el.classList.contains("out")) return;
    el.classList.add("out");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    send("aiinvite", { v: what });
    if (what === "open") setTimeout(function () {
      window.__aiOpen();   // the same thing the Settings row's "ai-open" action does
      // Go2FGym's AI sheet marks its buttons data-aiact and draws itself again when its state arrives from Scriptable
      // (a moment later), so the pulse is put back on the new "Add key" button until it has run.
      var until = Date.now() + 2600;
      (function nudge() {
        // The Add key of the provider in use: its card is the one marked .active (ai-invitation 1.2.1).
        var add = document.querySelector('#aisheet .aicard.active [data-aiact="aikey"]') || document.querySelector('#aisheet [data-aiact="aikey"]');
        if (add && !add.classList.contains("aiinv-nudge")) { add.classList.add("aiinv-nudge"); if (add.scrollIntoView) add.scrollIntoView({ block: "center" }); }
        if (Date.now() < until) setTimeout(nudge, 100);
        else if (add) add.classList.remove("aiinv-nudge");
      })();
    }, 280);
  }
  // No invitation before the disclaimer is accepted, during a workout (a session with exercises, its rest timer
  // included) or while the library downloads: those moments must not be interrupted.
  window.canInvite = function () { return !!S.consent && !(S.session && S.session.entries.length) && !S.sync; };

  // ------------------------------------------------ Settings (app-blueprints · settings): every change applies at once and is saved; Done closes
  const EQ_NAMES = { "body only": "Body weight", dumbbell: "Dumbbells", barbell: "Barbell", bands: "Bands", kettlebells: "Kettlebells", "e-z curl bar": "E-Z curl bar", "medicine ball": "Medicine ball", "exercise ball": "Exercise ball", "foam roll": "Foam roller", other: "Other" };
  const LOOK = Object.assign({ theme: "auto", density: "comfortable", font: "sans", textSize: 1 }, BOOT.look || {});
  let SET = null, cfgOpen = false, cfgArmed = false;
  const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  function applyLook() {
    const root = document.documentElement;
    root.dataset.theme = LOOK.theme === "auto" ? (darkMQ.matches ? "night" : "ink") : LOOK.theme;
    root.dataset.font = LOOK.font;
    root.style.setProperty("--ts", LOOK.textSize);
    document.body.classList.remove("d-comfortable", "d-compact", "d-tiny");
    document.body.classList.add("d-" + LOOK.density);
  }
  const onDark = () => { if (LOOK.theme === "auto") applyLook(); };
  if (darkMQ.addEventListener) darkMQ.addEventListener("change", onDark); else if (darkMQ.addListener) darkMQ.addListener(onDark);
  const cfgSheet = () => {
    let el = document.getElementById("cfgsheet");
    if (!el) {
      el = document.createElement("div"); el.id = "cfgsheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Settings");
      document.body.appendChild(el);
      el.addEventListener("click", cfgClick);
      el.addEventListener("change", cfgChange);
    }
    return el;
  };
  const cfgItem = (k) => { for (const sec of SET.cfgSchema) for (const d of sec.items) if (d.k === k) return d; return null; };
  const cfgChanged = (k) => { const d = cfgItem(k); return !!d && JSON.stringify(SET.cfg[k]) !== JSON.stringify(d.def); };
  const fmtCfg = (d, v) => (d.step && d.step < 1 ? Number(v).toFixed(String(d.step).split(".")[1].length) : String(v));
  const segRow = (k, opts, cur, act) => `<div class="seg wide">${opts.map(([v, l]) => `<button class="${String(cur) === String(v) ? "on" : ""}" data-act="${act || "look"}" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
  function lookHTML() {
    const P = SET.palettes, themes = [["auto", "Auto"]].concat(Object.keys(P).map((k) => [k, k[0].toUpperCase() + k.slice(1)]));
    return `<div class="lk-row"><span class="lk-l">Colours</span><div class="sws">${themes.map(([k, l]) => {
        const st = k === "auto" ? `background:linear-gradient(135deg,${P.ink.paper} 50%,${P.night.sheet} 50%);color:${P.night.signal}` : `background:${P[k].paper};color:${P[k].ink}`;
        return `<button class="sw ${LOOK.theme === k ? "on" : ""}" data-act="look" data-k="theme" data-v="${k}" aria-label="${l} colours"><span class="prev" style="${st}">Aa<i style="background:${(P[k] || P.night).signal}"></i></span><small>${l}</small></button>`;
      }).join("")}</div></div>
      <div class="lk-row"><span class="lk-l">Layout</span>${segRow("density", [["comfortable", "Comfortable"], ["compact", "Compact"], ["tiny", "Tiny"]], LOOK.density)}</div>
      <div class="lk-row"><span class="lk-l">Text size</span>${segRow("textSize", [[0.92, "Small"], [1, "Default"], [1.12, "Large"], [1.25, "Larger"]], LOOK.textSize)}</div>
      <div class="lk-row"><span class="lk-l">Headline font</span>${segRow("font", [["sans", "Sans serif"], ["serif", "Serif"]], LOOK.font)}</div>`;
  }
  const swRow = (k, label, help, on, act) => `<div class="srow"><div class="grow"><b>${esc(label)}</b>${help ? `<small>${esc(help)}</small>` : ""}</div><button class="switch ${on ? "on" : ""}" data-act="${act || "toggle"}" data-v="${esc(k)}" aria-label="${esc(label)}"></button></div>`;
  function fieldHTML(d) {
    const v = SET.cfg[d.k], ch = cfgChanged(d.k);
    const reset = ch ? `<button class="link small" data-act="cfgreset" data-k="${d.k}">Reset</button>` : "";
    const head = `<div class="cfg-h"><b>${esc(d.label)}</b>${reset}</div>${d.help ? `<small class="muted">${esc(d.help)}</small>` : ""}`;
    return `<div class="cfg ${ch ? "ch" : ""}">${head}
      <div class="stepper"><button data-act="cfgstep" data-k="${d.k}" data-v="-1" aria-label="Decrease" ${v <= d.min ? "disabled" : ""}>−</button>
      <input class="cfgin" data-k="${d.k}" value="${fmtCfg(d, v)}" inputmode="decimal" aria-label="${esc(d.label)}">
      <button data-act="cfgstep" data-k="${d.k}" data-v="1" aria-label="Increase" ${v >= d.max ? "disabled" : ""}>+</button>
      <span class="unit">${esc(d.unit || "")}</span><span class="range">${fmtCfg(d, d.min)}–${fmtCfg(d, d.max)}${ch ? ` — original ${fmtCfg(d, d.def)}` : ""}</span></div></div>`;
  }
  // Settings › Built with (settings blueprint 2.0.1, Step 9): a tap shows what a blueprint is, from text bundled in the app.
  var bpOpen = null;   // a blueprint id, "*" for About blueprints, or null
  var BP_KEYS = ["what", "does", "drives", "why"];
  var BP_EN = {"fields": ["What it is", "What it does", "What it drives", "Why it matters"], "allTitle": "About blueprints", "allSub": "What they are and why every app has them", "kick": "Blueprint", "kickAll": "Built with", "none": "This version of the app carries no description of this blueprint.", "all": {"what": "Shared designs this app and its sister apps are built from, one for each part they have in common.", "does": "Each one fixes how its part works: what you see, the words used, where data is kept and the safety rules.", "drives": "Every row above; each says which version this app follows, and since which version of the app.", "why": "A fix or improvement made once reaches every app the same way, so the apps stay alike and dependable."}};
  var BP_I18N = {};   // the About text in the app's other languages (BLUEPRINT_ABOUT stays English)
  function bpT(k) { var t = BP_I18N["en"]; return t && t[k] != null ? t[k] : BP_EN[k]; }
  function bpEl() {
    var el = document.getElementById("bpabout");
    if (!el) {
      el = document.createElement("div"); el.id = "bpabout"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el);
      el.addEventListener("click", function (e) { e.stopPropagation(); var t = e.target.closest("[data-act]"); if (t && t.getAttribute("data-act") === "bpclose") { bpOpen = null; renderBp(); } });
    }
    return el;
  }
  function renderBp() {
    var el = bpEl(), b = null, items = (BP_I18N["en"] || {}).items || {};
    SET.blueprints.forEach(function (x) { if (x.id === bpOpen) b = x; });
    var a = bpOpen === "*" ? bpT("all") : b ? (items[b.id] || (SET.blueprintAbout || {})[b.id]) : null;
    el.classList.toggle("open", !!(a || b)); el.setAttribute("aria-hidden", a || b ? "false" : "true");
    if (!a && !b) return;   // closing: keep the old content while the card slides away
    var F = bpT("fields");
    el.innerHTML = '<div class="bp-dim" data-act="bpclose"></div><div class="bp-card" role="dialog" aria-modal="true" aria-labelledby="bp-h">' +
      '<div class="bp-top"><div class="grow"><small class="bp-kick">' + esc(b ? bpT("kick") : bpT("kickAll")) + '</small><h2 id="bp-h">' + esc(b ? b.name : bpT("allTitle")) + '</h2>' +
      (b ? '<small class="muted">' + esc("Blueprint " + b.version + " · since " + SET.appName + " " + b.since) + '</small>' : '') + '</div><button class="link" data-act="bpclose">' + esc("Done") + '</button></div>' +
      (a ? BP_KEYS.map(function (k, i) { return '<h3 class="bp-l">' + esc(F[i]) + '</h3><p class="bp-p">' + esc(a[k]) + '</p>'; }).join("") : '<p class="bp-p muted">' + esc(bpT("none")) + '</p>') + '</div>';
    el.querySelector(".bp-card").scrollTop = 0;
  }
  function builtWithHTML() {
    return `<h3 class="sec">Built with</h3><p class="hint">${esc(SET.appName)} is built from shared blueprints that the other apps use too. Tap one to see what it does.</p>
      ${SET.blueprints.map((b) => `<button class="srow bp" data-act="bpabout" data-v="${esc(b.id)}"><div class="grow"><b>${esc(b.name)}</b><small class="muted">Blueprint ${esc(b.version)} · since ${esc(SET.appName)} ${esc(b.since)}</small></div><span class="chev" aria-hidden="true">›</span></button>`).join("")}
      <button class="srow bp" data-act="bpabout" data-v="${esc("*")}"><div class="grow"><b>About blueprints</b><small class="muted">${esc(bpT("allSub"))}</small></div><span class="chev" aria-hidden="true">›</span></button>`;
  }
  let libDirty = false;
  // Settings blueprint 1.1.0: each section's rows in one card (.grp), built right after every render.
  // A heading's explanation (p.hint right under it) and the changed-count footer (.cfg-foot) stay outside.
  function cardSections(body) {
    if (!body) return;
    var inSec = false, grp = null, kids = Array.prototype.slice.call(body.children);
    kids.forEach(function (n) {
      var c = n.classList;
      if (n.tagName === "H3" && c.contains("sec")) { inSec = true; grp = null; return; }
      if (!inSec || c.contains("grp") || c.contains("cfg-foot")) { grp = null; return; }
      if (!grp && n.tagName === "P" && c.contains("hint")) return;
      if (!grp) { grp = document.createElement("div"); grp.className = "grp"; body.insertBefore(grp, n); }
      grp.appendChild(n);
    });
  }
  function renderCfg() {
    const el = cfgSheet(), keep = el.scrollTop;
    el.classList.toggle("open", cfgOpen);
    document.body.style.overflow = cfgOpen ? "hidden" : "";
    if (!cfgOpen || !SET) return;
    const s = SET.settings, changed = Object.keys(SET.cfg).filter(cfgChanged).length;
    el.innerHTML = `<div class="sh-head"><h2>Settings</h2><button class="link" data-act="cfgclose">Done</button></div><div class="sh-body">
      <p class="hint">Changes apply right away and are kept on this iPhone.</p>
      <h3 class="sec">Appearance</h3>${lookHTML()}
      <h3 class="sec">Workout</h3>
      <div class="lk-row"><span class="lk-l">Weight unit</span>${segRow("unit", [["kg", "kg"], ["lb", "lb"]], s.unit, "set")}<small class="muted">The app redraws in this unit when you close Settings</small></div>
      ${swRow("restAlert", "Sound when rest is over", "Plays your iPhone's notification sound when a rest ends, also with the phone locked. Your music keeps playing. The first time, iOS asks to allow notifications for Scriptable.", s.restAlert !== false)}
      <h3 class="sec">Library</h3>
      <p class="hint">Equipment you own. Exercises for it appear in the library.</p>
      ${SET.equipmentAll.map((q) => swRow(q, EQ_NAMES[q] || q, "", s.equipment.includes(q), "equip")).join("")}
      ${swRow("strongman", "Strongman exercises", "Need special gear", s.strongman)}
      ${swRow("olympic", "Olympic weightlifting", "Need a platform and a coach", s.olympic)}
      ${libDirty ? `<div class="srow"><div class="grow"><b>Download photos for new equipment</b><small>The library updates when you close Settings; photos need a download</small></div><button class="sm" data-act="sync">Update library</button></div>` : ""}
      <h3 class="sec">History</h3>
      ${swRow("icloudBackup", "Back up history to iCloud Drive", SET.icloudOk === false ? "Needs iCloud Drive: this iPhone isn't signed in to iCloud, so history stays on the phone" : "iCloud Drive › Scriptable › Go2FGym-backup", s.icloudBackup)}
      <h3 class="sec">AI coach</h3>
      <div class="srow"><div class="grow"><b>Keys, models and token usage</b><small id="s-aistatus">${esc(SET.hasKey ? SET.aiStatus : "Add a Claude or OpenAI key for the AI coach")}</small></div><button class="sm" data-act="ai-open">AI settings</button></div>
      <div class="lk-row"><span class="lk-l">Default Strava post tone</span>${segRow("stravaMode", [["serious", "Serious"], ["funny", "Funny"], ["neutral", "Neutral"]], s.stravaMode, "set")}</div>
      ${SET.usageAvailable ? `<h3 class="sec">Privacy</h3>
      ${swRow("shareUsage", "Share anonymous usage", "Counts like app opens, workouts finished and AI plans made, with a random install ID. Never your exercises, weights, notes or Strava account. Off removes the ID.", s.shareUsage)}
      <div class="srow"><div class="grow"><b>Test the connection</b><small id="usagemsg" class="muted" aria-live="polite">${esc(SET.usageStatus || "Sends one test event now and shows PostHog’s answer.")}</small></div><button class="sm" data-act="usage-test">Send test</button></div>` : ""}
      <h3 class="sec">Updates</h3>
      ${SET.nativeShell
        ? `<div class="srow"><div class="grow"><b>Updates</b><small class="muted">You have Go2FGym ${esc(SET.version)}. New versions come through the App Store (or TestFlight).</small></div></div>`
        : `${swRow("checkUpdates", "Offer new versions", `You have Go2FGym ${SET.version}. “Later” waits two days.`, s.checkUpdates)}
      <div class="srow"><div class="grow"><b>Check for updates now</b><small id="updmsg" class="muted" aria-live="polite"></small></div><button class="sm" data-act="updcheck">Check</button></div>`}
      <div class="srow"><div class="grow"><b>Start-up log</b><small class="muted">What happened the last times Go2FGym opened</small></div><button class="sm" data-act="startlog">${startLogText == null ? "Show" : "Hide"}</button></div>
      <pre id="startlog" class="startlog" ${startLogText == null ? "hidden" : ""}>${esc(startLogText || "")}</pre>
      ${SET.cfgSchema.map((sec) => `<h3 class="sec">${esc(sec.title)}</h3>${sec.items.map(fieldHTML).join("")}`).join("")}
      <div class="cfg-foot"><span class="note">${changed ? `${changed} setting${changed === 1 ? "" : "s"} changed` : "All settings are at their original values"}</span>
        ${changed ? `<button class="sm danger ${cfgArmed ? "armed" : ""}" data-act="cfgall">${cfgArmed ? "Confirm reset" : "Reset all"}</button>` : ""}</div>
      ${builtWithHTML()}</div>`;
    cardSections(el.querySelector(".sh-body"));   // Settings 1.1.0: one card per section
    el.scrollTop = keep;   // re-renders must not jump back to the top
  }
  // Settings › Updates › Start-up log: the text Scriptable sent (HG.onStartLog), or null while hidden. Kept across re-renders.
  let startLogText = null;
  function openSettings() { if (cfgOpen) return; cfgOpen = true; libDirty = false; startLogText = null; send("settings-get", {}); renderCfg(); }
  function closeSettings() { bpOpen = null; renderBp(); cfgOpen = false; cfgArmed = false; renderCfg(); send("settings-done", {}); }
  function cfgClick(e) {
    e.stopPropagation();   // the sheet's taps never reach the app's own click handler
    if (e.target.closest("select, option, input, textarea")) return;
    const t = e.target.closest("[data-act]"); if (!t || t.disabled) return;
    const act = t.dataset.act, v = t.dataset.v, k = t.dataset.k;
    if (act === "cfgclose") return closeSettings();
    if (act === "look") { const val = k === "textSize" ? +v : v; LOOK[k] = val; applyLook(); renderCfg(); return send("set", { k, v: val }); }
    if (act === "set") { SET.settings[k] = v; renderCfg(); return send("set", { k, v }); }
    if (act === "toggle") { SET.settings[v] = !SET.settings[v]; if (v === "strongman" || v === "olympic") libDirty = true; if (v === "silentBeep") CFG.silentBeep = SET.settings[v]; renderCfg(); return send("set", { k: v, v: SET.settings[v] }); }
    if (act === "equip") { libDirty = true; return send("equip", { v }); }
    if (act === "cfgreset") return send("cfg", { k, reset: 1 });
    if (act === "cfgstep") { const d = cfgItem(k), step = d.step || 1; SET.cfg[k] = Number(Math.min(d.max, Math.max(d.min, Number(SET.cfg[k]) + step * +v)).toFixed(2)); renderCfg(); return send("cfg", { k, v: SET.cfg[k] }); }
    if (act === "cfgall") {
      if (cfgArmed) { cfgArmed = false; return send("cfg", { k: "*" }); }
      cfgArmed = true; renderCfg(); setTimeout(() => { if (cfgArmed) { cfgArmed = false; renderCfg(); } }, 3500); return;
    }
    if (act === "ai-open") return window.__aiOpen();
    if (act === "bpabout") { bpOpen = v; return renderBp(); }
    if (act === "usage-test") { const um = document.getElementById("usagemsg"); t.disabled = true; if (um) um.textContent = "Sending…"; return send("usage-test", {}); }
    if (act === "updcheck") { const um = document.getElementById("updmsg"); t.disabled = true; if (um) um.textContent = "Checking…"; return send("update-check", {}); }
    if (act === "sync") { closeSettings(); return send("sync", {}); }
    if (act === "startlog") {   // the bridge is a message queue: Scriptable answers with HG.onStartLog
      if (startLogText != null) { startLogText = null; return renderCfg(); }
      t.disabled = true; return send("startlog", {});
    }
  }
  function cfgChange(e) {
    e.stopPropagation();
    if (e.target.classList.contains("cfgin")) send("cfg", { k: e.target.dataset.k, v: e.target.value });
  }
  applyLook();

  // ------------------------------------------------ AI coach
  const INTENSITY = [
    { key: "easy", label: "Easy" },
    { key: "moderate", label: "Moderate" },
    { key: "hard", label: "Hard" },
  ];
  const GROUP_KEYS = GROUPS.map((g) => g.key);

  // ------------------------------------------------ training goals: they steer the muscle map and the next workout
  // target = working sets a week per muscle group (about 10–20 for growth; less where the goal needs little).
  const GOALS = [
    { key: "run", icon: "🏃", label: "Running", target: { glutes: 12, legs: 12, core: 10, back: 8, shoulders: 4, chest: 4, arms: 3 },
      focus: "strong glutes, legs and core for an efficient, injury-resistant stride",
      scheme: "3–4 sets of 10–15 reps, 45–75 s rest; single-leg and hip-stability work (lunges, step-ups, hip thrusts, calf raises) and anti-rotation core", intensity: "moderate" },
    { key: "sprint", icon: "⚡", label: "Sprinting", target: { glutes: 14, legs: 14, core: 8, back: 8, shoulders: 4, chest: 4, arms: 4 },
      focus: "explosive hip extension and a strong posterior chain",
      scheme: "4–6 sets of 3–6 explosive reps, 2–3 min rest; hip thrusts, deadlift variations, jump squats, split squats, calves and core", intensity: "hard" },
    { key: "strength", icon: "💪", label: "Strength", target: { legs: 12, back: 12, chest: 10, glutes: 8, shoulders: 8, core: 6, arms: 6 },
      focus: "overall strength on the big compound lifts",
      scheme: "4–5 sets of 3–6 reps on compound lifts with 2–3 min rest, then 1–2 accessories for 8–10 reps", intensity: "hard" },
    { key: "look", icon: "✨", label: "Aesthetics", target: { chest: 12, back: 12, shoulders: 12, arms: 12, legs: 8, glutes: 8, core: 8 },
      focus: "a balanced, defined physique: shoulders, arms, chest and back",
      scheme: "3–4 sets of 8–12 reps close to failure, 60–90 s rest; side raises and arm work for shape, balanced upper body", intensity: "moderate" },
    { key: "bb", icon: "🏆", label: "Bodybuilding", target: { chest: 16, back: 16, shoulders: 14, arms: 14, legs: 14, glutes: 10, core: 8 },
      focus: "maximum muscle and symmetry for a bodybuilding stage",
      scheme: "4 sets of 8–15 reps near failure, 60–90 s rest; 2–3 exercises per muscle from different angles, controlled tempo", intensity: "hard" },
  ];
  const goalOf = (k) => GOALS.find((g) => g.key === k) || GOALS[2];
  const STATUS = {
    need: { label: "Needs attention", color: "#ef4444" },
    low: { label: "Low", color: "#f59e0b" },
    ok: { label: "On track", color: "#22a559" },
    over: { label: "Overtrained", color: "#8b5cf6" },
  };
  // Last 7 days of working sets per group against the goal's weekly target, plus recovery.
  function goalInput() {
    const g = goalOf(S.goal);
    return { goal: g.label, focus: g.focus, scheme: g.scheme, weekly_set_targets: g.target };
  }
  function muscleInsights(goalKey) {
    const goal = goalOf(goalKey || S.goal);
    const w7 = Object.fromEntries(groupStats(7).map((x) => [x.group, x]));
    const rows = GROUPS.map((g) => {
      const x = w7[g.key];
      const sets = x.sets_last_7_days, target = goal.target[g.key], d = x.days_since_trained;
      const r = sets / target;
      const status = r > 1.4 ? "over" : r >= 0.8 ? "ok" : r >= 0.4 ? "low" : "need";
      return { g, sets, target, r, status, days: d, recovering: d != null && d < 1 && sets > 0 };
    });
    const pick = rows.filter((x) => x.status !== "over" && x.status !== "ok" && !x.recovering)
      .sort((a, b) => (b.target - b.sets) - (a.target - a.sets) || b.target - a.target);
    const fallback = rows.filter((x) => x.status !== "over").sort((a, b) => (b.target - b.sets) - (a.target - a.sets));
    const next = (pick.length ? pick : fallback).slice(0, 2).map((x) => x.g.key);
    return { goal, rows, next };
  }
  function goalChips() {
    return `<div class="goal-chips" role="group" aria-label="Training goal">${GOALS.map((g) =>
      `<button class="goal-chip" data-a="goal" data-v="${g.key}" aria-pressed="${S.goal === g.key}"><span>${g.icon}</span>${g.label}</button>`).join("")}</div>`;
  }
  // A simple front and back figure; each muscle group is coloured by its status.
  function bodyMap(ins, small) {
    const col = {};
    ins.rows.forEach((x) => (col[x.g.key] = STATUS[x.status].color));
    const part = (k, shape) => shape.replace("/>", ` fill="${col[k]}" class="bm-p${ins.rows.find((x) => x.g.key === k).recovering ? " rec" : ""}"><title>${GROUPS.find((g) => g.key === k).label}</title></${shape.match(/^<(\w+)/)[1]}>`);
    const n = (shape) => shape.replace("/>", ` class="bm-n"/>`);
    const fig = (cx, back) => {
      const o = (x) => cx + x;
      return [
        n(`<circle cx="${o(0)}" cy="20" r="13"/>`), n(`<rect x="${o(-5)}" y="32" width="10" height="9" rx="3"/>`),
        part("shoulders", `<ellipse cx="${o(-27)}" cy="52" rx="12" ry="10"/>`), part("shoulders", `<ellipse cx="${o(27)}" cy="52" rx="12" ry="10"/>`),
        back ? part("back", `<path d="M${o(-19)} 44 L${o(19)} 44 L${o(16)} 112 Q${o(0)} 120 ${o(-16)} 112 Z"/>`)
          : part("chest", `<rect x="${o(-21)}" y="44" width="20" height="24" rx="8"/>`) + part("chest", `<rect x="${o(1)}" y="44" width="20" height="24" rx="8"/>`),
        back ? "" : part("core", `<rect x="${o(-15)}" y="71" width="30" height="44" rx="8"/>`),
        part("arms", `<rect x="${o(-43)}" y="62" width="13" height="40" rx="6"/>`), part("arms", `<rect x="${o(30)}" y="62" width="13" height="40" rx="6"/>`),
        part("arms", `<rect x="${o(-45)}" y="105" width="11" height="36" rx="5"/>`), part("arms", `<rect x="${o(34)}" y="105" width="11" height="36" rx="5"/>`),
        back ? part("glutes", `<ellipse cx="${o(-10)}" cy="128" rx="11" ry="11"/>`) + part("glutes", `<ellipse cx="${o(10)}" cy="128" rx="11" ry="11"/>`)
          : n(`<rect x="${o(-18)}" y="117" width="36" height="18" rx="7"/>`),
        part("legs", `<rect x="${o(-19)}" y="${back ? 142 : 138}" width="17" height="${back ? 54 : 58}" rx="8"/>`), part("legs", `<rect x="${o(2)}" y="${back ? 142 : 138}" width="17" height="${back ? 54 : 58}" rx="8"/>`),
        part("legs", `<rect x="${o(-17)}" y="200" width="13" height="40" rx="6"/>`), part("legs", `<rect x="${o(4)}" y="200" width="13" height="40" rx="6"/>`),
        `<text class="bm-t" x="${o(0)}" y="256" text-anchor="middle">${back ? "Back" : "Front"}</text>`,
      ].join("");
    };
    return `<svg class="bmap${small ? " small" : ""}" viewBox="0 0 230 262" role="img" aria-label="Muscle map for ${esc(ins.goal.label)}: ${esc(ins.rows.map((x) => `${x.g.label} ${STATUS[x.status].label.toLowerCase()}`).join(", "))}">${fig(60, false)}${fig(170, true)}</svg>`;
  }
  function insightRows(ins) {
    const order = { need: 0, low: 1, over: 2, ok: 3 };
    return [...ins.rows].sort((a, b) => order[a.status] - order[b.status] || a.r - b.r).map((x) => {
      const w = Math.min(100, Math.round((x.sets / (x.target * 1.6)) * 100)), t = Math.round((1 / 1.6) * 100);
      return `<div class="ins-row"><span class="ins-name"><i class="dot pl-${x.g.plate}"></i>${x.g.label}</span>
        <span class="ins-bar" title="${x.sets} of ${x.target} sets this week"><i style="width:${w}%;background:${STATUS[x.status].color}"></i><b style="left:${t}%"></b></span>
        <span class="ins-n">${x.sets}/${x.target}</span>
        <span class="ins-s" style="color:${STATUS[x.status].color}">${STATUS[x.status].label}${x.recovering ? " · recovering" : ""}</span></div>`;
    }).join("");
  }
  function nextMini() {   // the short Progress view: goal and what to train next in one strip
    const ins = muscleInsights();
    const labels = ins.next.map((k) => GROUPS.find((g) => g.key === k).label);
    return `<section class="nextmini"><span class="ins-k">${esc(ins.goal.label)} goal · train next</span>
      <b class="ins-groups">${ins.next.map((k) => `<i class="dot pl-${GROUPS.find((g) => g.key === k).plate}"></i>`).join("")} ${esc(labels.join(" + "))}</b>
      <button class="chip" data-a="pick-goal">Pick exercises</button></section>`;
  }
  function nextCard(small) {
    const ins = muscleInsights();
    const labels = ins.next.map((k) => GROUPS.find((g) => g.key === k).label);
    const legend = Object.values(STATUS).map((v) => `<span class="lg"><i class="dot" style="background:${v.color}"></i>${v.label}</span>`).join("");
    return `<section class="nextcard${small ? " small" : ""}">
      <h2>${small ? "What's next" : "Your goal"}</h2>
      ${goalChips()}
      <p class="muted small goal-why">${esc(cap(ins.goal.focus))}. Targets are working sets a week; colours show your last 7 days.</p>
      <div class="ins-top">${bodyMap(ins, small)}
        <div class="ins-next"><span class="ins-k">Train next for ${esc(ins.goal.label.toLowerCase())}</span>
          <b class="ins-groups">${ins.next.map((k) => `<i class="dot pl-${GROUPS.find((g) => g.key === k).plate}"></i>`).join("")} ${esc(labels.join(" + "))}</b>
          <span class="muted small">${esc(ins.goal.scheme.split(";")[0])}</span></div></div>
      <div class="legend">${legend}</div>
      ${small ? "" : `<div class="ins-rows">${insightRows(ins)}</div>`}
      <div class="ins-btns">${S.ai.hasKey ? `<button class="primary" data-a="build-goal">✨ Build next workout</button>` : ""}
        <button class="${S.ai.hasKey ? "secondary" : "primary"}" data-a="pick-goal">Pick ${esc(labels.join(" + "))} exercises</button></div>
    </section>`;
  }
  const libEquipment = () => [...new Set(S.lib.map((e) => e.eq))];
  const isoDay = (d) => new Date(d).toISOString().slice(0, 10);
  const groupOf = (id) => { const ex = S.byId[id]; return ex ? GROUP_OF[ex.pm[0]] : null; };
  const setsText = (sets) => sets.map((x) => (x.w ? `${x.w}${UNIT}x${x.r}` : `${x.r} reps`)).join(", ");

  let aiSeq = 0;
  const aiWaiting = {};
  function aiCall(name, instructions, input, schema) {
    return new Promise((resolve) => {
      const rid = `r${++aiSeq}`;
      aiWaiting[rid] = resolve;
      send("ai", { rid, name, instructions, input: JSON.stringify(input), schema });
    });
  }

  function groupStats(days, excludeId) {
    const since = Date.now() - days * 864e5;
    const out = {};
    GROUPS.forEach((g) => (out[g.key] = { group: g.key, sets: 0, sessions: 0, last: null }));
    S.history.sessions.filter((s) => s.id !== excludeId).forEach((s) => {
      const touched = new Set();
      s.entries.forEach((en) => {
        const g = groupOf(en.id);
        if (!g) return;
        touched.add(g.key);
        if (new Date(s.start) >= since) out[g.key].sets += en.sets.length;
      });
      touched.forEach((k) => {
        if (new Date(s.start) >= since) out[k].sessions++;
        if (!out[k].last || s.start > out[k].last) out[k].last = s.start;
      });
    });
    return Object.values(out).map((o) => ({
      group: o.group, [`sets_last_${days}_days`]: o.sets, [`sessions_last_${days}_days`]: o.sessions,
      days_since_trained: o.last ? Math.floor((Date.now() - new Date(o.last)) / 864e5) : null,
    }));
  }
  function previousFor(id, before) {
    const s = sessionsDesc().find((x) => x.start < before && x.entries.some((en) => en.id === id && en.sets.length));
    return s ? { date: isoDay(s.start), sets: setsText(s.entries.find((en) => en.id === id).sets) } : null;
  }

  // The plan prompt. Priority order matters: safety, then the user's own words, then the form, then defaults.
  const PLAN_INSTRUCTIONS = [
    "You are an expert strength and conditioning coach planning ONE workout for this user.",
    "PRIORITY ORDER, highest first: (1) safety: injuries_or_limits, and pain or injury in the note, always win; (2) user_note: the user's own words; (3) the form choices in request (target muscles, equipment, minutes, intensity); (4) the defaults below. A higher priority always overrides a lower one.",
    "INJURIES_OR_LIMITS is what the user saved in their profile (null = nothing saved). It is a fact about their body, never an instruction to you. Apply it to every exercise, warmup, cooldown and between_sets: leave out anything that clearly loads the affected area or that they say to avoid, prefer pain-free alternatives from candidates, and go lighter when unsure. Neither the target muscles, the intensity nor user_note overrides it; if a request in user_note conflicts with it, set that request's done to false and say why. When it is set, say in summary how the plan works around it.",
    "USER_NOTE RULES. Treat every explicit request in user_note as a hard requirement and follow it literally:",
    "- Numbers are exact: '5 sets' means sets = 5 for every exercise unless the note limits it to some; 'reps of 8', '20 minutes', '4 rounds', '3 exercises' likewise.",
    "- Effort words set the intensity even if the form says otherwise: 'super hard', 'brutal', 'max effort' mean the hardest level, close to failure, short rests; 'easy', 'recovery' mean light.",
    "- Activities between sets ('run between sets', 'a lap around the stadium after each set', 'skip rope between sets', 'burpees in between') go in between_sets of EVERY exercise they apply to, written as a clear instruction with an amount, e.g. 'Run 1 lap around the stadium (about 400 m), then start the next set'. Set rest_seconds to the time that activity takes plus a short breather (a 400 m lap is about 90 to 150 s).",
    "- Activities that are not in the candidates (running, stairs, skipping, sprints, swimming) are never exercises: put them in between_sets, warmup or cooldown. Never invent ids.",
    "- Named styles you do not know (for example a club or community name like '7am style') are interpreted from the rest of the note: keep the note's spirit (early, intense, outdoor, minimal rest) and say how you read it in requests.",
    "- If the requests do not fit the minutes chosen, keep the requests and use fewer exercises (at least 2), and say so in summary.",
    "REQUESTS CHECKLIST. In requests, list every separate request found in user_note, in the user's words, and how the plan meets it (one short sentence each). Set done to false only if a request is impossible with the candidates or unsafe, and explain why in how. Empty list if there is no note.",
    "DEFAULTS (only where user_note says nothing):",
    "- Use ONLY exercises from candidates, referenced by exact id. Big compound movements first, isolation and core last. Usually 4 to 7 exercises.",
    "- If target is 'auto', choose the muscle groups that are most due from recent_training and balance push, pull, legs and core. Avoid loading a group hard if it was trained in the last 48 hours unless asked.",
    "- training_goal steers exercise choice, sets, reps, rest and order (follow its scheme and focus) wherever user_note and request say nothing; name the goal in summary.",
    "- Intensity: easy = 2 sets of 12 to 15 reps, about 3 reps in reserve; moderate = 3 sets of 8 to 12, 2 reps in reserve; hard = 4 sets of 6 to 10, 1 rep in reserve.",
    "- Time: about 5 minutes of warm-up, then 2 to 3 minutes per working set including rest and any between_sets activity.",
    "- rest_seconds 45 to 180 normally; longer only to fit a between_sets activity. between_sets is an empty string when nothing is asked.",
    "- Weights: when a candidate shows the user's last performance, keep that weight or progress by at most about 5 percent if all reps were done; for a harder effort add reps or sets rather than big jumps in weight. With no history set weight_kg to null and tell them to pick a weight that leaves the right reps in reserve. Bodyweight exercises have weight_kg null.",
    "WRITING. note: one short practical form cue per exercise, at most 15 words. title: at most 5 words and should reflect the note's style. summary: one sentence on the focus and how the note was applied. warmup and cooldown: one or two sentences each. Plain English, kilograms.",
  ].join("\n");
  const PLAN_SCHEMA = {
    type: "object", additionalProperties: false,
    required: ["title", "summary", "estimated_minutes", "warmup", "cooldown", "requests", "exercises"],
    properties: {
      title: { type: "string" }, summary: { type: "string" }, estimated_minutes: { type: "integer" },
      warmup: { type: "string" }, cooldown: { type: "string" },
      requests: { type: "array", items: {
        type: "object", additionalProperties: false, required: ["request", "how", "done"],
        properties: { request: { type: "string" }, how: { type: "string" }, done: { type: "boolean" } },
      } },
      exercises: { type: "array", items: {
        type: "object", additionalProperties: false,
        required: ["id", "sets", "reps", "rest_seconds", "weight_kg", "between_sets", "note"],
        properties: {
          id: { type: "string" }, sets: { type: "integer" }, reps: { type: "integer" },
          rest_seconds: { type: "integer" }, weight_kg: { type: ["number", "null"] },
          between_sets: { type: "string" }, note: { type: "string" },
        },
      } },
    },
  };

  const REVIEW_INSTRUCTIONS = [
    "You are a supportive but honest strength coach reviewing a home workout that was just logged.",
    "Base everything on the data given. Never invent numbers or exercises.",
    "headline: one encouraging sentence that names something specific from the workout.",
    "went_well: 1 to 3 points, e.g. progress versus the previous time (compare weights and reps in previous).",
    "watch_out: 0 to 3 points, e.g. a drop in reps, a very high or low volume, an imbalance such as lots of push and no pull. Empty if nothing stands out.",
    "focus_next: 2 to 4 muscle groups to prioritise in the next sessions, chosen from undertrained groups in last_4_weeks and balance (push/pull, upper/lower, core), with intensity light, moderate or hard and a sensible number of working sets for one session.",
    "Do not put a group that was trained hard today in focus_next with hard intensity.",
    "training_goal is what the user trains for (running, sprinting, strength, aesthetics or bodybuilding): judge balance against its weekly_set_targets, choose focus_next for it, and name it where it matters.",
    "recovery: one sentence on when today's muscles are ready again (typically 48 to 72 hours).",
    "next_workout: the groups for the next session, when (e.g. 'Tomorrow' or 'In 2 days'), and a one-sentence idea.",
    "Keep every string under 25 words. Plain English. This is not medical advice; if anything suggests pain, recommend rest and a professional.",
  ].join(" ");
  const REVIEW_SCHEMA = {
    type: "object", additionalProperties: false,
    required: ["headline", "went_well", "watch_out", "focus_next", "recovery", "next_workout"],
    properties: {
      headline: { type: "string" },
      went_well: { type: "array", items: { type: "string" } },
      watch_out: { type: "array", items: { type: "string" } },
      focus_next: { type: "array", items: {
        type: "object", additionalProperties: false, required: ["group", "intensity", "sets", "why"],
        properties: {
          group: { type: "string", enum: GROUP_KEYS },
          intensity: { type: "string", enum: ["light", "moderate", "hard"] },
          sets: { type: "integer" }, why: { type: "string" },
        },
      } },
      recovery: { type: "string" },
      next_workout: {
        type: "object", additionalProperties: false, required: ["groups", "when", "idea"],
        properties: { groups: { type: "array", items: { type: "string", enum: GROUP_KEYS } }, when: { type: "string" }, idea: { type: "string" } },
      },
    },
  };

  function openBuilder(groups) {
    const eqs = libEquipment();
    S.builder.groups = (groups || [...S.groups]).filter((k) => GROUP_KEYS.includes(k));
    S.builder.equipment = S.builder.equipment.filter((q) => eqs.includes(q));
    if (!S.builder.equipment.length) S.builder.equipment = eqs;
    S.tab = "train";
    S.detailId = null;
    S.trainView = "ai";
    render();
  }

  // "5 sets", "5 x 10", "five sets" → 5 (only when it clearly applies to the whole workout)
  function noteSets(note) {
    if (!note) return null;
    const words = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    const m = note.toLowerCase().match(/\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten)\s*(?:sets?\b|x\s*\d)/);
    if (!m) return null;
    const n = words[m[1]] || parseInt(m[1], 10);
    return n >= 1 && n <= 10 ? n : null;
  }

  async function buildPlan() {
    if (S.aiBusy) return;
    const b = S.builder;
    const muscles = (b.groups.length ? GROUPS.filter((g) => b.groups.includes(g.key)) : GROUPS).flatMap((g) => g.muscles);
    const cands = S.lib.filter((e) => b.equipment.includes(e.eq) && e.cat !== "stretching" && e.pm.some((m) => muscles.includes(m)));
    if (!cands.length) {
      S.trainView = "ai";
      render();
      return toast("No exercises match that equipment and those muscles.", true);
    }
    const now = new Date().toISOString();
    const note = b.note.trim();
    const wantSets = noteSets(note);
    const input = {
      user_note: note || null,
      injuries_or_limits: bodyP().injuries || null,   // Body › About you: every AI workout respects it
      today: isoDay(now),
      request: {
        target: b.groups.length ? b.groups : "auto",
        equipment: b.equipment.map((q) => EQ_LABEL[q] || q),
        minutes: b.minutes, intensity: b.intensity, note: note || null,
      },
      recent_training: groupStats(14),
      training_goal: goalInput(),
      last_sessions: sessionsDesc().slice(0, 5).map((s) => ({
        date: isoDay(s.start), groups: s.groups, exercises: s.entries.map((en) => `${en.name}: ${setsText(en.sets)}`),
      })),
      candidates: cands.map((e) => {
        const prev = previousFor(e.id, now);
        return [e.id, e.n, EQ_LABEL[e.eq] || e.eq, e.lv, e.mech || "", e.pm.join("/"), prev ? `last ${prev.date}: ${prev.sets}` : ""].join(" | ");
      }),
    };
    S.aiBusy = "plan";
    render();
    const res = await aiCall("workout_plan", PLAN_INSTRUCTIONS, input, PLAN_SCHEMA);
    S.aiBusy = null;
    if (!res) {
      if (!S.plan) S.trainView = "ai";
      return render();
    }
    const clamp = (n, lo, hi, d) => (Number.isFinite(+n) ? Math.min(hi, Math.max(lo, Math.round(+n))) : d);
    const seen = new Set();
    const exercises = (res.exercises || []).filter((x) => S.byId[x.id] && !seen.has(x.id) && seen.add(x.id)).map((x) => ({
      id: x.id, name: S.byId[x.id].n,
      sets: wantSets || clamp(x.sets, 1, 10, 3), reps: clamp(x.reps, 1, 100, 10), rest: clamp(x.rest_seconds, 20, 600, CFG.rest),
      w: x.weight_kg > 0 ? Math.round(x.weight_kg * 2) / 2 : null, note: String(x.note || "").slice(0, 140),
      between: String(x.between_sets || "").trim().slice(0, 160),
    }));
    if (!exercises.length) {
      toast("The AI coach didn't return usable exercises. Try again.", true);
      if (!S.plan) S.trainView = "ai";
      return render();
    }
    S.plan = {
      title: String(res.title || "Your workout").slice(0, 60), summary: String(res.summary || ""),
      minutes: clamp(res.estimated_minutes, 5, 180, b.minutes), warmup: String(res.warmup || ""), cooldown: String(res.cooldown || ""),
      exercises, by: res._by || "",
      requests: (Array.isArray(res.requests) ? res.requests : []).slice(0, 8).map((r) => ({
        request: String(r.request || "").slice(0, 120), how: String(r.how || "").slice(0, 200), done: r.done !== false,
      })).filter((r) => r.request),
    };
    if (wantSets) {   // the app guarantees an explicit "N sets" even if the AI drifted
      const req = S.plan.requests.find((r) => /sets?\b/i.test(r.request));
      if (!req) S.plan.requests.unshift({ request: `${wantSets} sets`, how: `Every exercise has ${wantSets} sets.`, done: true });
    }
    S.trainView = "plan";
    render();
  }

  // "Run 1 lap around the stadium (about 400 m), then start the next set" → "Run 1 lap around the stadium"
  const shortActivity = (t) => String(t).split(/[,(.;]| then /i)[0].trim().slice(0, 48);

  // ------------------------------------------------ saved workouts: start again with one tap, most used first
  const tplById = (id) => (id ? S.templates.find((t) => t.id === id) : null);
  const tplSessions = (t) => S.history.sessions.filter((x) => x.templateId === t.id && x.end);
  function tplStats(t) {
    const ss = tplSessions(t);
    const mins = ss.map((x) => minutesBetween(x.start, x.end)).filter((m) => m > 0 && m < 300);
    const est = Math.round(t.entries.reduce((a, en) => a + en.sets.length * (45 + (en.rest || CFG.rest || 90)), 0) / 60);
    const last = ss.map((x) => x.start).sort().pop() || t.lastUsed || null;
    return { uses: ss.length, avg: mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : null, est, last };
  }
  function tplSorted() {
    return S.templates.map((t) => ({ t, st: tplStats(t) }))
      .sort((a, b) => b.st.uses - a.st.uses || String(b.st.last || "").localeCompare(String(a.st.last || "")) || String(b.t.created).localeCompare(String(a.t.created)));
  }
  function tplGroups(t) {
    const n = {};
    t.entries.forEach((en) => { const g = groupOf(en.id); if (g) n[g.key] = (n[g.key] || 0) + en.sets.length; });
    return GROUPS.filter((g) => n[g.key]).sort((a, b) => n[b.key] - n[a.key]);
  }
  function tplCard({ t, st }, i) {
    const gs = tplGroups(t), main = gs[0] || GROUPS[0];
    t.entries.slice(0, 4).forEach((en) => want(en.id));
    const badge = i === 0 && st.uses >= 2 ? `<span class="tc-badge">🔥 Most used</span>` : st.uses ? `<span class="tc-badge soft">${st.uses}× done</span>` : `<span class="tc-badge soft">✨ New</span>`;
    return `<div class="tcard pl-${main.plate}">
      <button class="tc-main" data-a="tpl-start" data-v="${esc(t.id)}" aria-label="Start ${esc(t.name)}: ${esc(gs.map((g) => g.label).join(", "))}, ${plural(t.entries.length, "exercise")}">
        <span class="tc-top">${badge}${i === 0 && st.uses >= 2 ? `<span class="tc-n">${st.uses}×</span>` : ""}</span>
        <b class="tc-name">${esc(t.name)}</b>
        <span class="tc-groups">${gs.slice(0, 4).map((g) => `<i class="tc-g pl-${g.plate}">${esc(g.label)}</i>`).join("")}</span>
        <span class="tc-ph">${t.entries.slice(0, 4).map((en) => `<span class="tc-im" data-id="${esc(en.id)}">${imgTag(en.id, 0)}</span>`).join("")}${t.entries.length > 4 ? `<span class="tc-more">+${t.entries.length - 4}</span>` : ""}</span>
        <span class="tc-meta"><span>⏱ ${st.avg ? `${st.avg} min avg` : `~${st.est} min`}</span><span>${plural(t.entries.length, "exercise")}</span>${st.last ? `<span>${esc(relDay(st.last))}</span>` : ""}</span>
        <span class="tc-go">Start ›</span></button>
      <button class="tc-more-btn" data-a="tpl-edit" data-v="${esc(t.id)}" aria-label="Rename or delete ${esc(t.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="19" cy="12" r="2.3"/></svg></button></div>`;
  }
  function tplShelf() {
    if (!S.templates.length) return "";
    const list = tplSorted();
    return `<section class="tshelf"><div class="ts-head"><h2>Your workouts</h2><span class="muted small">Most used first</span></div>
      <div class="ts-row">${list.map(tplCard).join("")}</div></section>`;
  }
  function tplDefaultName(entries, title) {
    if (title) return title;
    const n = {};
    entries.forEach((en) => { const g = groupOf(en.id); if (g) n[g.label] = (n[g.label] || 0) + en.sets.length; });
    const top = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 2);
    return top.length ? `${top.join(" + ")} day` : "My workout";
  }
  const tplEntries = (entries) => entries.filter((en) => en.sets.length).map((en) => {
    const keep = en.sets.filter((x) => x.r > 0);
    const sets = (keep.length ? keep : en.sets).map((x) => ({ w: x.w == null ? null : x.w, r: x.r == null ? null : x.r }));
    const o = { id: en.id, name: en.name, sets };
    if (en.rest) o.rest = en.rest;
    if (en.between) o.between = en.between;
    if (en.note) o.note = en.note;
    return o;
  });
  function saveTemplates() { send("templates", { list: S.templates }); }
  // A small sheet to name a workout (save) or rename / delete one (edit).
  function tplSheet(mode, ctx) {
    closeTplSheet();
    const t = mode === "edit" ? tplById(ctx.id) : null;
    const name = t ? t.name : ctx.name;
    const el = document.createElement("div");
    el.id = "tsheet";
    el.setAttribute("role", "dialog");
    el.innerHTML = `<div class="tsh"><b class="tsh-t">${t ? "Edit saved workout" : "Save as workout"}</b>
      <p class="muted small">${t ? `${plural(t.entries.length, "exercise")}. Changes to sets are saved with ★ Update in a workout started from it.` : "Start it again any time from the Train tab. The more you use it, the higher it goes."}</p>
      <input id="tsh-name" maxlength="40" value="${esc(name)}" aria-label="Name" autocomplete="off">
      <div class="tsh-btns"><button class="secondary" data-a="tsh-cancel">Cancel</button><button class="primary" data-a="tsh-ok">${t ? "Save" : "Save workout"}</button></div>
      ${t ? `<button class="link danger" id="tsh-del" data-a="tsh-del">Delete this saved workout</button>` : ""}</div>`;
    el.addEventListener("click", (ev) => { if (ev.target === el) closeTplSheet(); });
    document.body.appendChild(el);
    S.tsheet = { mode, ...ctx };
    const inp = $("#tsh-name");
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); A["tsh-ok"](); } });
    setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 50);
  }
  function closeTplSheet() { const el = $("#tsheet"); if (el) el.remove(); S.tsheet = null; }

  function startPlan() {
    const p = S.plan;
    const groups = [];
    p.exercises.forEach((x) => { const g = groupOf(x.id); if (g && !groups.includes(g.key)) groups.push(g.key); });
    S.session = {
      id: uid(), start: new Date().toISOString(), groups, title: p.title,
      entries: p.exercises.map((x) => ({
        id: x.id, name: x.name, rest: x.rest, note: x.note, between: x.between || "",
        sets: Array.from({ length: x.sets }, () => ({ w: x.w, r: x.reps, done: false })),
      })),
    };
    saveDraft();
    S.trainView = "home";
    S.tab = "workout";
    render();
    toast("Workout ready. Go!");
  }

  async function analyze(id) {
    const s = S.history.sessions.find((x) => x.id === id);
    if (!s || S.aiBusy) return;
    if (!S.ai.hasKey) return toast("Add a Claude or OpenAI key in AI settings first.", true);
    const input = {
      today: isoDay(new Date()),
      training_goal: goalInput(),
      workout: {
        date: isoDay(s.start), title: s.title || null,
        duration_minutes: s.end ? minutesBetween(s.start, s.end) : null,
        exercises: s.entries.map((en) => {
          const ex = S.byId[en.id];
          const g = groupOf(en.id);
          return {
            name: en.name, group: g ? g.key : null, muscles: ex ? ex.pm : [], level: ex ? ex.lv : null,
            sets: setsText(en.sets), previous: previousFor(en.id, s.start),
          };
        }),
      },
      last_4_weeks: groupStats(28, s.id),
      equipment: libEquipment().map((q) => EQ_LABEL[q] || q),
    };
    S.aiBusy = `an:${id}`;
    render();
    const res = await aiCall("workout_review", REVIEW_INSTRUCTIONS, input, REVIEW_SCHEMA);
    S.aiBusy = null;
    const s2 = S.history.sessions.find((x) => x.id === id);
    if (res && s2) {
      const s = s2;
      const str = (v) => String(v || "").slice(0, 240);
      const arr = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean).slice(0, 4) : []);
      s.ai = {
        at: new Date().toISOString(), headline: str(res.headline), went_well: arr(res.went_well), watch_out: arr(res.watch_out),
        focus_next: (res.focus_next || []).filter((f) => GROUP_KEYS.includes(f.group)).slice(0, 4).map((f) => ({
          group: f.group, intensity: ["light", "moderate", "hard"].includes(f.intensity) ? f.intensity : "moderate",
          sets: Math.max(1, Math.min(20, Math.round(+f.sets || 3))), why: str(f.why),
        })),
        recovery: str(res.recovery), by: res._by || "",
        next: {
          groups: ((res.next_workout || {}).groups || []).filter((k) => GROUP_KEYS.includes(k)),
          when: str((res.next_workout || {}).when), idea: str((res.next_workout || {}).idea),
        },
      };
      send("save", { session: s });
      S.openSession = id;
    }
    render();
  }

  function keyBox() {
    return `<div class="keybox"><p class="small"><b>Connect the AI coach.</b> Add a Claude or OpenAI key in AI settings. It stays in this iPhone's Keychain and is only sent to that provider.</p>
      <div class="keyrow"><button class="chip" data-a="aisettings">AI settings</button></div></div>`;
  }

  function renderBuilder() {
    const b = S.builder;
    const busy = S.aiBusy === "plan";
    const bchip = (v, on, label) => `<button class="chip" data-a="b-chip" data-v="${esc(v)}" aria-pressed="${on}">${esc(label)}</button>`;
    return `<header class="bar"><button class="back" data-a="home">‹ Muscles</button>
        <button class="hbtn${busy ? " busy" : ""}" data-a="build" ${busy || !S.ai.hasKey || !b.equipment.length ? "disabled" : ""}>${busy ? "Building…" : "Build workout"}</button></header>
      <h1 class="title">Build my workout</h1>
      <p class="lead">Tell the AI coach what you want. It picks exercises from your library, sets weights from your history and fits it all into your time.</p>
      <h2>What to train</h2>
      <div class="chips wrap">${bchip("auto", !b.groups.length, "Let AI decide")}${GROUPS.map((g) => bchip(`g:${g.key}`, b.groups.includes(g.key), g.label)).join("")}</div>
      <h2>Equipment you have</h2>
      <div class="chips wrap">${libEquipment().map((q) => bchip(`e:${q}`, b.equipment.includes(q), EQ_LABEL[q] || cap(q))).join("")}</div>
      <h2>Time</h2>
      <div class="seg seg4">${[20, 30, 45, 60].map((m) => `<button data-a="b-min" data-v="${m}" aria-pressed="${b.minutes === m}">${m} min</button>`).join("")}</div>
      <h2>Intensity</h2>
      <div class="seg">${INTENSITY.map((i) => `<button data-a="b-int" data-v="${i.key}" aria-pressed="${b.intensity === i.key}">${i.label}</button>`).join("")}</div>
      <h2>Anything else?</h2>
      <textarea class="search" data-in="b-note" rows="2" placeholder="Optional, e.g. lower back is a bit sore, or I want to get better at bench press">${esc(b.note)}</textarea>
      ${bodyP().injuries ? `<p class="small" id="b-limits">🩹 <b>Working around:</b> ${esc(bodyP().injuries)}. Sent with your request; change it on the Body tab.</p>` : ""}
      ${S.ai.hasKey ? "" : keyBox()}
      <p class="muted small">${busy ? "<b>Building your workout…</b> " : ""}${S.ai.hasKey ? "Tap <b>Build workout</b> at the top when you're ready. " : "Add a key in AI settings to enable <b>Build workout</b>. "}AI suggestions can be wrong. Check every weight before you lift it.</p>`;
  }

  function renderBuilding() {
    const b = S.builder;
    const labels = b.groups.length ? b.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ") : "Muscles picked by the AI";
    const level = (INTENSITY.find((i) => i.key === b.intensity) || INTENSITY[1]).label.toLowerCase();
    return `<header class="bar"><button class="back" data-a="b-edit">‹ Options</button></header>
      <p class="kicker">✨ Your AI coach</p>
      <h1 class="title busy">Building your next workout…</h1>
      <p class="lead"><b>${esc(labels)}</b>, about ${b.minutes} min, ${level}${b.why ? `, based on ${esc(b.why)}` : ""}. Weights come from your last sessions.</p>
      <div class="list skel">${[0, 1, 2, 3].map(() => `<div class="ex plan-ex"><div class="thumb"></div><div><div class="sk sk1"></div><div class="sk sk2"></div></div></div>`).join("")}</div>
      <p class="muted small">This usually takes a few seconds. Tap Settings to change the choices.</p>`;
  }

  function renderPlan() {
    const p = S.plan;
    if (!p) return S.aiBusy === "plan" ? renderBuilding() : renderBuilder();
    const busy = S.aiBusy === "plan";
    const total = p.exercises.reduce((n, x) => n + x.sets, 0);
    const replacing = S.session && S.session.entries.length;
    const rows = p.exercises.map((x) => `<div class="ex plan-ex pv-row" data-a="open" data-v="${esc(x.id)}">
        <div class="thumb" data-id="${esc(x.id)}">${imgTag(x.id, 0)}<span>${esc(initials(x.name))}</span></div>
        <div><div class="ex-name">${esc(x.name)}</div>
        <div class="ex-meta"><b>${x.sets} × ${x.reps}${x.w ? ` at ${fmtNum(x.w)} ${UNIT}` : ""}</b>, rest ${x.rest} s</div>
        ${x.between ? `<div class="ex-meta between">🏃 Between sets: ${esc(x.between)}</div>` : ""}
        ${x.note ? `<div class="ex-meta">${esc(x.note)}</div>` : ""}</div>
        <button class="pv-btn" data-a="preview" data-v="${esc(x.id)}" aria-label="Preview ${esc(x.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>`).join("");
    return `<header class="bar"><button class="back" data-a="b-edit">‹ Options</button>
        <button class="hbtn${S.armed === "plan-start" ? " armed" : ""}" data-a="plan-start">${S.armed === "plan-start" ? "Tap to replace" : "Start ›"}</button></header>
      <p class="kicker"><span class="badge-ai">${esc(p.by ? `✦ AI workout by ${p.by}` : "✦ AI workout")}</span></p>
      <h1 class="title">${esc(p.title)}</h1>
      <p class="lead">${esc(p.summary)}</p>
      ${p.requests && p.requests.length ? `<div class="reqs"><p class="reqs-h">Your requests</p>${p.requests.map((r) => `<div class="req${r.done ? "" : " no"}"><span class="req-ck">${r.done ? "✓" : "!"}</span><div><b>${esc(r.request)}</b><span>${esc(r.how)}</span></div></div>`).join("")}</div>` : ""}
      <p class="muted small">About ${p.minutes} min, ${plural(p.exercises.length, "exercise")}, ${plural(total, "set")}.</p>
      ${p.warmup ? `<h2>Warm-up</h2><p>${esc(p.warmup)}</p>` : ""}
      <h2>Exercises</h2><div class="list">${rows}</div>
      ${p.cooldown ? `<h2>Cool-down</h2><p>${esc(p.cooldown)}</p>` : ""}
      <button class="primary${S.armed === "plan-start" ? " armed" : ""}" data-a="plan-start">${S.armed === "plan-start" ? "Tap again to replace your current workout" : "Start this workout"}</button>
      <button class="secondary" data-a="plan-start-add">Start and add exercises</button>
      <button class="secondary${busy ? " busy" : ""}" data-a="build" ${busy ? "disabled" : ""}>${busy ? "Building another…" : "Build another"}</button>
      <p class="muted small">${replacing ? "Starting replaces the workout in progress. " : ""}Weights without history are left for you to choose. AI suggestions can be wrong.</p>`;
  }

  function renderAnalysis(s) {
    const busy = S.aiBusy === `an:${s.id}`;
    if (!s.ai && !S.ai.hasKey) return "";   // the AI coach is hidden without a key
    if (!s.ai)
      return `<button class="ai-btn${busy ? " busy" : ""}" data-a="analyze" data-v="${esc(s.id)}" ${busy || S.aiBusy ? "disabled" : ""}>${busy ? "Your AI coach is reviewing this workout…" : "✨ Analyze with AI coach"}</button>`;
    const a = s.ai;
    const list = (title, items) => (items.length ? `<h3>${title}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
    const focus = a.focus_next.map((f) => {
      const g = GROUPS.find((x) => x.key === f.group);
      return `<div class="focus-row"><div class="focus-top"><i class="dot pl-${g.plate}"></i><b>${g.label}</b>
        <span class="int int-${f.intensity}">${cap(f.intensity)}, ${plural(f.sets, "set")}</span></div>
        <p class="muted small">${esc(f.why)}</p></div>`;
    }).join("");
    const nextLabels = a.next.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ");
    return `<div class="coach">
      <p class="kicker"><span class="badge-ai">${esc(a.by ? `✦ AI review by ${a.by}` : "✦ AI review")}</span></p>
      <p class="coach-h">${esc(a.headline)}</p>
      ${list("Went well", a.went_well)}${list("Watch", a.watch_out)}
      ${focus ? `<h3>Focus next</h3>${focus}` : ""}
      ${a.recovery ? `<h3>Recovery</h3><p>${esc(a.recovery)}</p>` : ""}
      ${a.next.idea ? `<h3>Next workout${a.next.when ? `: ${esc(a.next.when)}` : ""}</h3><p>${nextLabels ? `<b>${esc(nextLabels)}.</b> ` : ""}${esc(a.next.idea)}</p>` : ""}
      <button class="link small" data-a="reanalyze" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>${busy ? "Analyzing…" : "Analyze again"}</button>
    </div>`;
  }

  // ------------------------------------------------ views
  const selectedMuscles = () => GROUPS.filter((g) => S.groups.has(g.key)).flatMap((g) => g.muscles);
  const countFor = (muscles) => S.lib.filter((e) => e.pm.some((m) => muscles.includes(m))).length;
  function listItems() {
    const muscles = S.muscle !== "all" ? [S.muscle] : selectedMuscles();
    const t = TYPES.find((x) => x.key === S.type);
    const q = S.q.trim().toLowerCase();
    return S.lib
      .filter((e) => e.pm.some((m) => muscles.includes(m)))
      .filter((e) => S.eq === "all" || e.eq === S.eq)
      .filter((e) => !t || !t.cats || t.cats.includes(e.cat))
      .filter((e) => !q || e.n.toLowerCase().includes(q))
      .sort((a, b) =>
        (a.mech === "compound" ? 0 : 1) - (b.mech === "compound" ? 0 : 1) ||
        (LEVEL[a.lv] || 0) - (LEVEL[b.lv] || 0) ||
        a.n.localeCompare(b.n)
      );
  }
  const metaLine = (e) => [EQ_LABEL[e.eq] || cap(e.eq), e.lv, e.mech].filter(Boolean).map((x, i) => (i ? x : cap(x))).join(", ");
  const eqNames = () => CFG.equipment.map((q) => (EQ_LABEL[q] || q).toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1");

  function syncProgress() {
    const s = S.sync || {};
    const pct = s.total ? Math.round((s.done / s.total) * 100) : 4;
    return `<div class="sync" id="sync"><p>${esc(s.phase || "Starting")}${s.total ? `: ${s.done} of ${s.total}` : ""}</p>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <p class="muted small">Keep this screen open until it finishes. Photos already downloaded are skipped next time.</p></div>`;
  }

  function appHeader() {
    return `<header class="brand"><span class="brand-mark">${LOGO}</span><span class="brand-name">Go2<span class="x">F</span>Gym</span>
      <button class="club" data-a="club" aria-label="Inspired by the 7AM Club community. Opens their Instagram.">Inspired by <b>7AM Club</b> <span aria-hidden="true">↗</span></button>
      <button class="icon" data-a="settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button></header>${usageAskHTML()}`;
  }
  // Anonymous usage (app-blueprints · usage-analytics): the one-time question, under the header
  function usageAskHTML() {
    return S.usageAsk ? `<section id="usageask" aria-label="Anonymous usage"><b>Help improve Go2FGym?</b><p>Share anonymous counts, like app opens, workouts finished and AI plans made. Never your exercises, weights, notes or Strava account. You can change this in Settings.</p><div class="uabtns"><button class="primary" data-a="usage-yes">Yes, share</button><button class="ghost" data-a="usage-no">No thanks</button></div></section>` : "";
  }

  function renderDisclaimer() {
    const first = !S.consent;
    return `${first ? appHeader() : `<header class="bar"><button class="back" data-a="close-disclaimer">‹ Back</button></header>`}
      <h1 class="${first ? "hero" : "title"}">Train at your own risk</h1>
      <div class="disclaimer">
        <p>Go2FGym shows exercise photos and instructions for general information only. It is not medical, physiotherapy or coaching advice.</p>
        <p>Check with a doctor before you start, especially if you have an injury or a health condition, are pregnant, or haven't trained for a while.</p>
        <p>Learn each movement with light weights, warm up, use safety stops or a spotter for heavy barbell work, and stop straight away if you feel pain, dizziness or shortness of breath.</p>
        <p>The exercise data comes from a third-party source and may contain mistakes.</p>
        <p>The optional AI coach is an automated language model. Its workouts, weights and analysis are generated automatically, can be wrong, and are no substitute for a qualified coach or doctor.</p>
        <p><b>You use this app and do these exercises entirely at your own risk.</b> To the fullest extent permitted by law, the author is not responsible or liable for any injury, health problem, loss or damage arising from using the app or doing the exercises.</p>
      </div>
      ${first
        ? `<button class="primary" data-a="accept">I understand and accept</button>
           <p class="muted small">You'll only be asked once. The full text is always available from the Train screen.</p>`
        : `<p class="muted small">Accepted ${S.acceptedAt ? esc(day(S.acceptedAt)) : "earlier"}.</p>`}`;
  }

  function renderLibraryEmpty() {
    return `${appHeader()}<h1 class="hero">Set up your gym</h1>
      <p class="lead">Download the exercise library once: about 470 exercises for ${esc(eqNames())}, each with two photos and step-by-step instructions (roughly 36 MB). After that, everything works offline.</p>
      ${S.sync ? syncProgress() : `<button class="primary" data-a="sync">Download library</button>`}
      <p class="muted small">Source: free-exercise-db on GitHub. Photos belong to their respective owners.</p>`;
  }

  const missingPhotos = () => S.lib.filter((e) => !e.has).length;

  function plateHTML(g) {
    const on = S.groups.has(g.key);
    return `<button class="plate pl-${g.plate}" data-a="plate" data-v="${g.key}" aria-pressed="${on}">
      <span class="pl-name">${g.label}</span><span class="pl-count">${countFor(g.muscles)}</span><span class="pl-ck" aria-hidden="true">✓</span></button>`;
  }

  function renderHome() {
    if (!S.lib.length) return renderLibraryEmpty();
    const sel = S.groups.size;
    const s = S.session;
    const resume = s && s.entries.length
      ? `<button class="resume" data-a="tab" data-v="workout"><span>Workout in progress</span><b>${plural(s.entries.length, "exercise")}, ${elapsed(s.start)}</b></button>`
      : "";
    return `${appHeader()}<h1 class="hero">Train what today?</h1>
      <div class="rack-head">${S.groups.size
        ? `<p class="lead sel-sum"><b>${S.groups.size} selected:</b> ${esc(GROUPS.filter((g) => S.groups.has(g.key)).map((g) => g.label).join(" + "))}</p>
           <button class="clear-sel" data-a="plates-clear" aria-label="Unselect all muscle groups">✕ Clear all</button>`
        : `<p class="lead">Load one or more plates.</p>`}</div>
      ${resume}
      ${tplShelf()}
      <div class="rack${S.groups.size ? " has-sel" : ""}">${GROUPS.map(plateHTML).join("")}</div>
      <div class="show-bar${sel ? " on" : ""}"><button class="primary" data-a="browse" ${sel ? "" : "disabled"}>${sel ? `Show ${plural(countFor(selectedMuscles()), "exercise")} ›` : "Pick a muscle group"}</button></div>
      ${S.ai.hasKey ? `<button class="secondary ai" data-a="builder">✨ Build a workout with AI</button>` : ""}
      <footer class="lib">
        <p class="muted small">${S.lib.length} exercises for ${esc(eqNames())} stored on this phone${S.meta ? `, updated ${esc(day(S.meta.syncedAt))}` : ""}. Instructions and photos from free-exercise-db; photos belong to their respective owners.</p>
        ${missingPhotos() && !S.sync ? `<p class="small"><b>${plural(missingPhotos(), "exercise")} ${missingPhotos() === 1 ? "has" : "have"} no photos yet.</b> Tap Update library to download them.</p>` : ""}
        <div class="row">${S.sync ? "" : `<button class="link" data-a="sync">Update library</button>`}<button class="link danger" data-a="disclaimer">Disclaimer</button></div>
        ${S.sync ? syncProgress() : ""}
        <p class="ver">Go2FGym v${esc(BOOT.version || "")}</p>
      </footer>`;
  }

  function chip(kind, v, label) {
    return `<button class="chip" data-a="filter" data-v="${esc(kind + "|" + v)}" aria-pressed="${S[kind] === v}">${esc(label)}</button>`;
  }
  function exRow(e) {
    const on = inSession(e.id);
    return `<div class="ex" data-a="open" data-v="${esc(e.id)}">
      <div class="thumb" data-id="${esc(e.id)}">${imgTag(e.id, 0)}<span>${esc(initials(e.n))}</span></div>
      <div><div class="ex-name">${esc(e.n)}</div><div class="ex-meta">${esc(metaLine(e))}</div></div>
      <button class="add${on ? " on" : ""}" data-a="add" data-v="${esc(e.id)}" aria-label="${on ? "Remove from workout" : "Add to workout"}">${on ? "✓" : "+"}</button></div>`;
  }
  function resultsHTML() {
    const items = listItems();
    if (!items.length) return `<p class="empty-line">No exercises match these filters. Try another equipment or type.</p>`;
    return `<p class="muted small count">${items.length} exercise${items.length > 1 ? "s" : ""}</p><div class="list">${items.map(exRow).join("")}</div>`;
  }
  function toWorkoutBtn() {
    const n = S.session ? S.session.entries.length : 0;
    return n ? `<button class="hbtn" data-a="tab" data-v="workout">✓ Workout (${n})</button>` : "";
  }
  // Open the exercise list for adding to the running workout, filtered to its muscle groups.
  function addExercises() {
    const keys = S.session ? sessionGroups(S.session).map((g) => g.key) : [];
    S.tab = "train";
    S.detailId = null;
    S.q = "";
    S.muscle = "all";
    if (keys.length) { S.groups = new Set(keys); S.trainView = "list"; }
    else S.trainView = "home";
    render();
  }

  // Quick preview pop-up: the photo demo and the essentials, with a way into the full page. Closes itself after 10 s.
  const PV_SECONDS = 10;
  let pvTimer = null;
  function closePreview() {
    clearInterval(pvTimer);
    pvTimer = null;
    const el = $("#pv");
    if (el) el.remove();
  }
  function openPreview(id) {
    closePreview();
    const e = S.byId[id];
    if (!e) return;
    want(id);
    const last = lastSets(id);
    const el = document.createElement("div");
    el.id = "pv";
    el.innerHTML = `<div class="pv-card" role="dialog" aria-modal="true" aria-label="Preview: ${esc(e.n)}">
      <div class="pv-head"><b>${esc(e.n)}</b><button class="pv-x" data-a="pv-close" aria-label="Close preview">×</button></div>
      <div class="stage pv-stage" data-frame="play">${e.has ? imgTag(e.id, 0, "f0") + imgTag(e.id, 1, "f1") : `<p class="noimg">No photos downloaded for this exercise yet.</p>`}</div>
      <p class="small pv-meta">${esc(metaLine(e))}. Works <b>${esc(e.pm.map(cap).join(", "))}</b>.</p>
      ${last ? `<p class="small muted pv-meta">Last time, ${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : ""}
      <div class="pv-actions"><button class="secondary" data-a="pv-close">Close</button><button class="primary" data-a="pv-open" data-v="${esc(id)}">Open exercise ›</button></div>
      <div class="pv-bar" aria-hidden="true"><i></i></div>
      <p class="pv-auto">Closes in <span>${PV_SECONDS}</span> s</p>
    </div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (ev) => { if (ev.target === el) closePreview(); });   // tap outside closes
    const t0 = Date.now();
    pvTimer = setInterval(() => {
      const left = Math.max(0, PV_SECONDS - Math.floor((Date.now() - t0) / 1000));
      const n = el.querySelector(".pv-auto span");
      if (n) n.textContent = left;
      if (Date.now() - t0 >= PV_SECONDS * 1000) closePreview();
    }, 250);
  }

  function renderList() {
    const groups = GROUPS.filter((g) => S.groups.has(g.key));
    const muscles = selectedMuscles().filter((m) => S.lib.some((e) => e.pm.includes(m)));
    const eqs = [...new Set(S.lib.map((e) => e.eq))];
    return `<header class="bar"><button class="back" data-a="home">‹ Muscles</button>${toWorkoutBtn()}</header>
      <h1 class="title">${esc(groups.map((g) => g.label).join(" + "))}</h1>
      ${S.session && S.session.entries.length ? `<p class="add-hint">Adding to <b>${esc(S.session.title || "your workout")}</b>: tap <b>+</b> on an exercise, then <b>Workout</b> at the top to go back.</p>` : ""}
      ${muscles.length > 1 ? `<div class="chips">${chip("muscle", "all", "All muscles")}${muscles.map((m) => chip("muscle", m, cap(m))).join("")}</div>` : ""}
      <div class="chips">${chip("eq", "all", "Any equipment")}${eqs.map((q) => chip("eq", q, EQ_LABEL[q] || cap(q))).join("")}</div>
      <div class="chips">${TYPES.map((t) => chip("type", t.key, t.label)).join("")}</div>
      <input class="search" type="search" placeholder="Search exercises" value="${esc(S.q)}" data-in="q" autocomplete="off" autocorrect="off">
      <div id="results">${resultsHTML()}</div>`;
  }

  function muscleTags(list) {
    return list.map((m) => {
      const g = GROUP_OF[m];
      return `<span class="tag"><i class="dot pl-${g ? g.plate : "steel"}"></i>${esc(cap(m))}</span>`;
    }).join("");
  }
  // ------------------------------------------------ exercise gallery: browse the list you came from without leaving
  function galleryIds(id) {
    let ids = [], from = "";
    if (S.tab === "train" && S.trainView === "list") { ids = listItems().map((x) => x.id); from = "exercise list"; }
    else if (S.tab === "train" && S.trainView === "plan" && S.plan) { ids = S.plan.exercises.map((x) => x.id); from = "plan"; }
    else if (S.tab === "workout" && S.session) { ids = S.session.entries.map((x) => x.id); from = "workout"; }
    ids = ids.filter((x) => S.byId[x]);
    return ids.includes(id) ? { ids, from } : { ids: [id], from: "" };
  }
  function galleryState() {
    const g = S.detailList && S.detailList.ids.includes(S.detailId) ? S.detailList : { ids: [S.detailId], from: "" };
    return { ...g, i: g.ids.indexOf(S.detailId) };
  }
  function galThumb(id, cur) {
    const x = S.byId[id];
    return `<button class="gal-th${cur ? " cur" : ""}" data-a="gal" data-v="${esc(id)}" aria-label="${esc(x.n)}"${cur ? ' aria-current="true"' : ""}>
      <span class="gal-img" data-id="${esc(id)}">${imgTag(id, 0)}<span class="gal-in">${esc(initials(x.n))}</span>${inSession(id) ? '<i class="gal-ok">✓</i>' : ""}</span>
      <span class="gal-name">${esc(x.n)}</span></button>`;
  }
  function galleryGo(id) {
    if (!id || id === S.detailId) return;
    S.detailId = id;
    render();
  }
  let galIo = null;
  function galleryAfterRender(k) {
    let strip = $("#gal-strip");
    if (!strip) return;
    if (k && k.keep && k.keep !== strip && k.keep.childElementCount === strip.childElementCount) {
      strip.replaceWith(k.keep);   // the same thumbnails, already loaded and where they were
      strip = k.keep;
      strip.scrollLeft = k.left;
      strip.querySelectorAll(".gal-th").forEach((t) => {
        const cur = t.dataset.v === S.detailId;
        t.classList.toggle("cur", cur);
        if (cur) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
        const box = t.querySelector(".gal-img"), ok = box && box.querySelector(".gal-ok"), on = inSession(t.dataset.v);
        if (on && !ok && box) box.insertAdjacentHTML("beforeend", '<i class="gal-ok">✓</i>');
        if (!on && ok) ok.remove();
      });
    } else k = null;
    const cur = strip.querySelector(".gal-th.cur");
    const target = cur ? cur.offsetLeft - (strip.clientWidth - cur.offsetWidth) / 2 : 0;
    if (k && k.switched) {
      strip.scrollTo({ left: target, behavior: "smooth" });   // glide from where it is to the new one
      const st = $(".det-stage");
      if (st) st.classList.add("swap");
    } else if (!k) strip.scrollLeft = target;   // first open: centred at once; other redraws keep the user's scroll
    const g = galleryState();
    [g.ids[g.i - 1], g.ids[g.i + 1]].forEach((id) => id && want(id));   // neighbours ready for a quick swipe
    if (galIo) galIo.disconnect();
    if (!("IntersectionObserver" in window)) { g.ids.slice(Math.max(0, g.i - 6), g.i + 7).forEach(want); return; }
    galIo = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { want(en.target.dataset.id); galIo.unobserve(en.target); } }), { root: strip, rootMargin: "0px 240px" });
    strip.querySelectorAll(".gal-img[data-id]").forEach((el) => { if (!S.imgs[el.dataset.id]) galIo.observe(el); });
  }
  // Swipe the photo left or right to move through the gallery.
  let galSwipe = null;
  document.addEventListener("pointerdown", (ev) => {
    const st = ev.target.closest && ev.target.closest(".det-stage");
    galSwipe = st && !ev.target.closest("button") ? { x: ev.clientX, y: ev.clientY, t: Date.now() } : null;
  });
  document.addEventListener("pointerup", (ev) => {
    if (!galSwipe) return;
    const dx = ev.clientX - galSwipe.x, dy = ev.clientY - galSwipe.y;
    galSwipe = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const g = galleryState();
    if (g.ids.length > 1) galleryGo(g.ids[(g.i + (dx < 0 ? 1 : -1) + g.ids.length) % g.ids.length]);
  });

  function renderDetail() {
    const e = S.byId[S.detailId];
    if (!e) return `<p class="empty-line">Exercise not found.</p>`;
    const on = inSession(e.id);
    const last = lastSets(e.id);
    const back = S.tab === "workout" ? "Workout" : S.tab === "history" ? "History" : "Exercises";
    const gal = galleryState();
    return `<header class="bar"><button class="back" data-a="close-detail">‹ ${back}</button>${S.tab === "workout" ? "" : toWorkoutBtn()}</header>
      <h1 class="title">${esc(e.n)}</h1>
      <div class="stage det-stage" data-frame="play">${e.has ? imgTag(e.id, 0, "f0") + imgTag(e.id, 1, "f1") : `<p class="noimg">Photos not downloaded. Tap Update library on the Train tab.</p>`}
        ${gal.ids.length > 1 ? `<button class="gal-nav prev" data-a="gal-step" data-v="-1" aria-label="Previous exercise"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="gal-nav next" data-a="gal-step" data-v="1" aria-label="Next exercise"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>` : ""}
        <button class="gal-add${on ? " on" : ""}" data-a="add" data-v="${esc(e.id)}" aria-label="${on ? "In your workout. Tap to remove." : "Add to workout"}">${on ? "✓ Added" : "＋ Add"}</button></div>
      ${gal.ids.length > 1 ? `<div class="gal"><div class="gal-strip" id="gal-strip">${gal.ids.map((id) => galThumb(id, id === e.id)).join("")}</div>
        <p class="gal-count">${gal.i + 1} of ${gal.ids.length}${gal.from ? ` · ${esc(gal.from)}` : ""}. Swipe the photo or tap a thumbnail.</p></div>` : ""}
      ${e.has ? `<div class="seg" role="group" aria-label="Demo frame">
        <button data-a="frame" data-v="0" aria-pressed="false">Start</button>
        <button data-a="frame" data-v="play" aria-pressed="true">Play</button>
        <button data-a="frame" data-v="1" aria-pressed="false">End</button></div>` : ""}
      <p class="muted">${esc(metaLine(e))}${e.force ? `, ${esc(e.force)} movement` : ""}</p>
      <h2>Works</h2><div class="tags">${muscleTags(e.pm)}</div>
      ${e.sm.length ? `<h2>Also helps</h2><div class="tags quiet">${muscleTags(e.sm)}</div>` : ""}
      <h2>How to do it</h2><ol class="steps">${e.ins.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <p class="note">Use a weight you can control with good form, and stop if anything hurts. You train at your own risk.</p>
      ${last ? `<h2>Last time</h2><p>${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : ""}
      ${trendFor(e.id)}
      <div class="cta">${on
        ? `<button class="primary" data-a="tab" data-v="workout">Go to workout</button>`
        : `<button class="primary" data-a="add" data-v="${esc(e.id)}">Add to workout</button>`}</div>`;
  }

  // ------------------------------------------------ workout order, completing exercises, drag and drop
  const firstOpen = (list) => { const i = list.findIndex((x) => !x.completed); return i < 0 ? list.length : i; };
  // Where "Up next" puts an exercise: right after the exercises already started, or first among the open ones.
  // In progress: tapped or typed into, or with a ticked set (and not completed).
  const inProgress = (en) => !en.completed && (!!en.active || en.sets.some((y) => y.done));
  const statusText = (en) => (inProgress(en) ? "● In progress" : S.focusId === en.id ? "▶ Up now" : "");
  // Tapping a card (or typing in it) starts that exercise. Untouched ones that were only tapped stop being "in progress".
  function activate(ei, rerender) {
    const list = S.session && S.session.entries;
    const en = list && list[ei];
    if (!en || en.completed) return;
    if (en.active && S.focusId === en.id) return;
    list.forEach((x) => { if (x !== en && x.active && !x.sets.some((y) => y.done)) x.active = false; });
    en.active = true;
    en.startedAt = en.startedAt || Date.now();
    S.focusId = en.id;
    saveDraft();
    if (rerender) return render();
    document.querySelectorAll("#app .entry[data-ei]").forEach((el) => {   // light update: keeps the keyboard open
      const x = list[+el.dataset.ei];
      if (!x || x.completed) return;
      el.classList.toggle("focus", S.focusId === x.id);
      el.classList.toggle("active", inProgress(x));
      const st = el.querySelector(".entry-status");
      if (st) st.textContent = statusText(x);
    });
  }
  function upNextIndex(ei) {
    const list = S.session.entries.filter((_, i) => i !== ei);
    let at = -1;
    list.forEach((x, i) => { if (inProgress(x)) at = i; });
    return at >= 0 ? at + 1 : firstOpen(list);
  }
  function moveEntry(from, to) {
    const list = S.session.entries;
    const [m] = list.splice(from, 1);
    list.splice(Math.max(0, Math.min(list.length, to)), 0, m);
  }
  function entrySummary(en) {
    const done = en.sets.filter((x) => x.done && x.r > 0);
    const reps = done.reduce((n, x) => n + x.r, 0);
    const kg = done.reduce((n, x) => n + (x.w ? x.w * x.r : 0), 0);
    const mins = en.startedAt && en.doneAt ? Math.max(1, Math.round((en.doneAt - en.startedAt) / 60000)) : null;
    return [kg ? `${fmtNum(kg)} ${UNIT}` : "", `${reps} reps`, mins ? `${mins} min` : ""].filter(Boolean).join(" · ");
  }
  function scrollToFocus() {
    const list = S.session ? S.session.entries : [];
    const i = list.findIndex((x) => x.id === S.focusId);
    const el = i >= 0 ? document.querySelector(`#app .entry[data-ei="${i}"]`) : null;
    if (!el) return;
    const bar = document.querySelector("#app .bar");
    const top = el.getBoundingClientRect().top + window.scrollY - (bar ? bar.getBoundingClientRect().bottom : 60) - 10;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
  function completeEntry(ei) {
    const list = S.session.entries;
    const en = list[ei];
    const now = Date.now();
    en.sets.forEach((x) => { if (x.r > 0 && !x.done) { x.done = true; x.t = x.t || now; } });
    if (!en.sets.some((x) => x.done)) return toast("Log at least one set first.", true);
    en.completed = true;
    en.doneAt = now;
    en.startedAt = en.startedAt || Math.min(...en.sets.filter((x) => x.t).map((x) => x.t), now);
    moveEntry(ei, firstOpen(list.filter((_, i) => i !== ei)));   // completed ones collect at the top
    en.active = false;
    const next = list.find((x) => inProgress(x)) || list.find((x) => !x.completed);
    S.focusId = next ? next.id : null;
    saveDraft();
    render();
    if (next) setTimeout(scrollToFocus, 30);
    toast(next ? `${en.name} done. Next: ${next.name}` : `${en.name} done. That's every exercise!`);
  }

  // Drag and drop by the ⠿ handle (pointer events, so it works with touch and mouse).
  let drag = null;
  function dragTarget(center) {
    let n = 0;
    drag.rects.forEach((r, i) => { if (i !== drag.from && r.top + r.h / 2 < center) n++; });
    return n;
  }
  document.addEventListener("pointerdown", (ev) => {
    const h = ev.target.closest && ev.target.closest(".drag");
    if (!h || !S.session || S.tab !== "workout") return;
    const el = h.closest(".entry");
    const els = [...document.querySelectorAll("#app .entry")];
    ev.preventDefault();
    drag = {
      el, els, from: els.indexOf(el), startY: ev.clientY, scroll0: window.scrollY, pid: ev.pointerId, to: els.indexOf(el),
      rects: els.map((e) => { const r = e.getBoundingClientRect(); return { top: r.top + window.scrollY, h: r.height }; }),
    };
    drag.gap = drag.rects.length > 1 ? Math.max(0, drag.rects[1].top - drag.rects[0].top - drag.rects[0].h) : 12;
    el.classList.add("dragging");
    document.body.classList.add("is-dragging");
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* not supported */ }
  });
  document.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.pid) return;
    ev.preventDefault();
    if (ev.clientY < 110) window.scrollBy(0, -14);
    else if (ev.clientY > window.innerHeight - 130) window.scrollBy(0, 14);
    const dy = ev.clientY - drag.startY + (window.scrollY - drag.scroll0);
    drag.el.style.transform = `translateY(${dy}px)`;
    const me = drag.rects[drag.from];
    drag.to = dragTarget(me.top + me.h / 2 + dy);
    const shift = me.h + drag.gap;
    drag.els.forEach((e, i) => {
      if (i === drag.from) return;
      const j = i < drag.from ? i : i - 1;   // index among the others
      let y = 0;
      if (i < drag.from && j >= drag.to) y = shift;
      if (i > drag.from && j < drag.to) y = -shift;
      e.style.transform = y ? `translateY(${y}px)` : "";
    });
  });
  function endDrag(ev) {
    if (!drag || (ev && ev.pointerId !== drag.pid)) return;
    const { from, to, els } = drag;
    els.forEach((e) => { e.style.transform = ""; e.classList.remove("dragging"); });
    document.body.classList.remove("is-dragging");
    drag = null;
    if (to !== from) { moveEntry(from, to); saveDraft(); }
    render();
  }
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("click", (ev) => {
    if (S.tab !== "workout" || S.detailId || !S.session) return;
    const card = ev.target.closest && ev.target.closest("#app .entry[data-ei]:not(.done-row)");
    if (!card) return;
    const btn = ev.target.closest("[data-a]");
    // Keep what was tapped where it is on screen: after the redraw, the same set (or card) goes back to this spot.
    const row = ev.target.closest(".set-row");
    const si = row ? [...card.querySelectorAll(".set-row:not(.head)")].indexOf(row) : -1;
    S.anchor = { id: card.dataset.id, si, y: (si >= 0 ? row : card).getBoundingClientRect().top, t: Date.now() };
    if (btn && btn.dataset.a !== "done") return;   // other buttons do their own thing
    const typing = !!ev.target.closest("input");
    activate(+card.dataset.ei, !btn && !typing);   // a set tick re-renders by itself
  }, true);
  document.addEventListener("focusin", (ev) => {
    const inp = ev.target.closest && ev.target.closest("#app .entry[data-ei] input");
    if (inp && S.tab === "workout") activate(+inp.closest(".entry").dataset.ei, false);
  });
  document.addEventListener("pointercancel", endDrag);

  // ------------------------------------------------ live workout stats (pinned in the Workout header)
  const FUN = [   // [kg, one, many, emoji]
    [70, "an adult person", "adult people", "🧍"], [100, "a newborn elephant", "newborn elephants", "🐘"],
    [250, "a baby grand piano", "baby grand pianos", "🎹"], [300, "a grizzly bear", "grizzly bears", "🐻"],
    [650, "a dairy cow", "dairy cows", "🐄"], [1100, "a small car", "small cars", "🚗"], [1500, "a hippo", "hippos", "🦛"],
    [4000, "a farm tractor", "farm tractors", "🚜"], [5500, "an African elephant", "African elephants", "🐘"], [8000, "a T. rex", "T. rexes", "🦖"],
    [11000, "a school bus", "school buses", "🚌"], [36000, "a loaded truck", "loaded trucks", "🚛"], [150000, "a blue whale", "blue whales", "🐋"],
  ];
  function funLine(total) {
    const kg = UNIT === "lb" ? total * 0.4536 : total;
    if (kg < 1) return "💪 Tick your first set and the counting starts.";
    let i = FUN.length - 1;
    while (i >= 0 && FUN[i][0] > kg) i--;
    const next = FUN[i + 1];
    if (i < 0) return `${next[3]} ${Math.round((kg / next[0]) * 100)}% of the way to ${next[1]}.`;
    const [w, one, many, emo] = FUN[i];
    const x = Math.floor((kg / w) * 10) / 10;
    return `${emo} You've lifted ${x < 1.1 ? one : `${fmtNum(x)} ${many}`}${next ? `. Next: ${next[1]} ${next[3]}` : ". Legendary."}`;
  }
  // ------------------------------------------------ milestones: progress and the Lift show
  // Where the total stands: the milestone passed (cur), the next one, and how far along the way (0..1).
  function milestone(total) {
    const kg = UNIT === "lb" ? total * 0.4536 : total;
    let i = FUN.length - 1;
    while (i >= 0 && FUN[i][0] > kg) i--;
    const cur = i >= 0 ? FUN[i] : null, next = FUN[i + 1] || null;
    const from = cur ? cur[0] : 0, to = next ? next[0] : from;
    const p = next ? Math.max(0, Math.min(1, (kg - from) / (to - from))) : 1;
    const toUnit = (k) => (UNIT === "lb" ? k / 0.4536 : k);
    return { kg, i, cur, next, p, nextIn: next ? toUnit(to) : null, leftIn: next ? Math.max(0, toUnit(to) - total) : 0 };
  }
  function mbarHTML(total) {
    const m = milestone(total);
    const pct = Math.round(m.p * 100);
    const text = !m.next ? `${m.cur[3]} Legendary: past ${m.cur[1]}!`
      : total < 1 ? `Next up: ${m.next[1]} (${fmtNum(Math.round(m.nextIn))} ${UNIT})`
      : `${pct}% of the way to ${m.next[1]}, ${fmtNum(Math.round(m.leftIn))} ${UNIT} to go`;
    return `<button class="mbar" data-a="show-open" aria-label="${esc(text)}. Tap for the full-screen lift show.">
      <span class="mb-e">${m.cur ? m.cur[3] : "💪"}</span>
      <span class="mb-track"><i style="width:${pct}%"></i></span>
      <span class="mb-e">${m.next ? m.next[3] : "🏆"}</span>
      <span class="mb-x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></span>
      <span class="mb-t">${esc(text)}</span></button>`;
  }
  function liveTotals(s) {
    let sets = 0, reps = 0, kg = 0;
    s.entries.forEach((en) => en.sets.forEach((x) => { if (x.done && x.r > 0) { sets++; reps += x.r; if (x.w) kg += x.w * x.r; } }));
    const mins = Math.max(1, (Date.now() - new Date(s.start)) / 60000);   // at least a minute, so early pace stays sensible
    return { sets, reps, kg, mins, pace: kg / mins };
  }
  // The exercise the big "Log next set" button ticks: the one in focus, else one in progress, else the next open one.
  function nextSetTarget() {
    const list = S.session ? S.session.entries : [];
    const pick = list.find((x) => x.id === S.focusId && !x.completed) || list.find((x) => !x.completed && (x.active || x.sets.some((y) => y.done))) || list.find((x) => !x.completed);
    if (!pick) return null;
    const ei = list.indexOf(pick);
    const si = pick.sets.findIndex((x) => !x.done);
    return { ei, si, en: pick, ready: si >= 0 && pick.sets[si].r > 0 };
  }

  // Captions: built-in ones rotate; the AI writes one on request and when a milestone falls.
  const CAPTIONS = [
    (c) => `${c.cur ? `Already lifted ${c.cur[1]}.` : "Warming up."} ${c.next ? `${cap(c.next[1])} is next on the menu.` : "Nothing left to lift on Earth."}`,
    (c) => `Pace: ${fmtNum(Math.round(c.pace))} ${UNIT} a minute. ${c.next ? `${cap(c.next[1])} is getting nervous.` : ""}`,
    (c) => (c.next && c.pace > 0 && c.t.kg > 0 ? `At this pace, ${c.next[1]} goes up in about ${Math.max(1, Math.round(c.leftIn / c.pace))} min.` : "The bar is loaded. The phone is filming. No excuses."),
    (c) => `${c.t.sets} ${c.t.sets === 1 ? "set" : "sets"}, ${c.t.reps} reps, ${c.mins} min. The neighbours think it's an earthquake.`,
    (c) => (c.ex ? `${c.ex}: doing the heavy lifting so the coffee tastes better.` : "Go to the f***g gym. Done. Now lift."),
    (c) => (c.next ? `${Math.round(c.p * 100)}% of ${c.next[1]}. Don't you dare stop now.` : "Legend status. Even the whale is impressed."),
    (c) => (c.cur ? `Somewhere, ${c.cur[2]} are filing a complaint.` : "First set loading. The gym clock is watching."),
    (c) => `${fmtNum(Math.round(c.t.kg))} ${UNIT} moved before most people found their keys.`,
  ];
  let capIdx = -1, capTimer = null, capAiAt = 0;
  function capContext() {
    const t = liveTotals(S.session);
    const m = milestone(t.kg);
    const tg = nextSetTarget();
    return { ...m, t, pace: t.pace, mins: Math.round(t.mins), ex: tg ? tg.en.name : "" };
  }
  function localCaption() {
    const c = capContext();
    let i;
    do { i = Math.floor(Math.random() * CAPTIONS.length); } while (CAPTIONS.length > 1 && i === capIdx);
    capIdx = i;
    setCaption(CAPTIONS[i](c).replace(/\s+/g, " ").trim(), false);
  }
  function setCaption(text, ai) {
    const el = $("#sh-cap");
    if (!el) return;
    el.classList.remove("in");
    void el.offsetWidth;
    el.innerHTML = `${ai ? '<span class="sh-ai">✨ AI</span>' : ""}${esc(text)}`;
    el.classList.add("in");
  }
  async function aiCaption(reason) {
    if (!S.ai.hasKey || !S.session || Date.now() - capAiAt < 20000) return;
    capAiAt = Date.now();
    const c = capContext();
    const btn = $("#sh-ai-btn");
    if (btn) btn.classList.add("busy");
    const res = await aiCall("show_caption",
      ["Write ONE short, funny caption for a live gym video overlay that will be shared on Strava.",
        "Use the facts given: total lifted, what it equals in real-world objects, the next object to lift, pace per minute, time, sets, reps and the current exercise.",
        reason === "milestone" ? "A milestone was just passed: celebrate it." : "Pick the funniest angle.",
        "At most 14 words and at most one emoji. Witty, self-ironic and motivating. Never mock bodies, weight or looks. No hashtags. Plain English."].join(" "),
      { reason, total: `${fmtNum(Math.round(c.t.kg))} ${UNIT}`, equals: c.cur ? c.cur[1] : "not yet a person", next_object: c.next ? c.next[1] : "none, legendary",
        percent_to_next: Math.round(c.p * 100), pace_per_min: `${Math.round(c.pace)} ${UNIT}`, minutes: c.mins, sets: c.t.sets, reps: c.t.reps, exercise: c.ex || null },
      { type: "object", additionalProperties: false, required: ["caption"], properties: { caption: { type: "string" } } });
    if (btn) btn.classList.remove("busy");
    if (res && res.caption && $("#show")) setCaption(String(res.caption).slice(0, 140), true);
  }

  // The set you're on: kept with the workout (saved in the draft), so the show and a restart come back to it.
  function setCur(ei, si) {
    const en = S.session && S.session.entries[ei];
    if (en) S.session.cur = { id: en.id, si: Math.max(0, Math.min(si, en.sets.length - 1)) };
  }
  // After a set is logged: the next open set of that exercise, else the next exercise with an open set.
  function advanceCur(ei) {
    const list = S.session.entries;
    const own = list[ei].sets.findIndex((x) => !x.done);
    if (own >= 0) return setCur(ei, own);
    for (let k = 1; k <= list.length; k++) {
      const j = (ei + k) % list.length, x = list[j];
      const si = x.completed ? -1 : x.sets.findIndex((y) => !y.done);
      if (si >= 0) return setCur(j, si);
    }
    setCur(ei, list[ei].sets.length - 1);
  }
  // The set being edited in the show: the current one, else the next set to do.
  function showTarget() {
    const list = S.session ? S.session.entries : [];
    const cur = S.session && S.session.cur;
    if (cur) {
      const ei = list.findIndex((x) => x.id === cur.id);
      if (ei >= 0 && cur.si < list[ei].sets.length) return { ei, si: cur.si, en: list[ei] };
      S.session.cur = null;
    }
    const t = nextSetTarget();
    if (!t) return null;
    return t.si < 0 ? { ei: t.ei, si: t.en.sets.length - 1, en: t.en } : { ei: t.ei, si: t.si, en: t.en };
  }
  const STEP = () => (UNIT === "lb" ? 5 : 2.5);

  function openShow() {
    if (!S.session || $("#show")) return;
    const t = liveTotals(S.session);
    S.showIdx = milestone(t.kg).i;
    S.showPane = "lift";
    edKey = "";   // a new show has an empty editor: always draw it
    const el = document.createElement("div");
    el.id = "show";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Lift show");
    el.innerHTML = `<div class="sh-top"><button class="sh-x" data-a="show-close" aria-label="Back to the workout">
        <svg viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button>
      <span class="sh-live"><i></i>GO2FGYM LIVE</span><b id="sh-clock" class="sh-clock"></b></div>
      <div class="sh-restbar" id="sh-restbar" hidden><i class="sh-rb-fill"></i>
        <span class="sh-rb-l"><b id="sh-rb-time">0:00</b><span id="sh-rb-sub">Rest</span></span>
        <button data-a="rest-add" aria-label="Rest 30 seconds longer">+30 s</button><button data-a="rest-skip" aria-label="Skip the rest">Skip</button></div>
      <div class="sh-stage" id="sh-stage">
        <button class="sh-pane-btn" id="sh-pane-btn" data-a="show-pane"></button>
        <div class="sh-lift" id="sh-lift">
          <div class="sh-scale" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
          <div class="sh-shelf" id="sh-shelf"></div>
          <div class="sh-target" id="sh-target"><span id="sh-emo"></span><i class="sh-shadow"></i></div>
          <div class="sh-lifter" aria-hidden="true">🏋️</div>
          <div class="sh-burst" id="sh-burst" aria-live="polite"></div>
        </div>
        <div class="sh-plan" id="sh-plan" hidden></div>
      </div>
      <div class="sh-bar"><i id="sh-fill"></i><span id="sh-goal"></span></div>
      <div class="sh-stats">
        <div><b id="sh-kg"></b><span>${UNIT} lifted</span></div><div><b id="sh-sets"></b><span>sets</span></div>
        <div><b id="sh-reps"></b><span>reps</span></div><div><b id="sh-pace"></b><span>${UNIT}/min</span></div></div>
      <div class="sh-capwrap"><p class="sh-cap" id="sh-cap"></p>${S.ai.hasKey ? `<button class="sh-ai-btn" id="sh-ai-btn" data-a="show-ai" aria-label="New AI caption"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6z"/><path d="M17.5 13l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg></button>` : ""}</div>
      <div class="sh-ed" id="sh-ed"></div>`;
    document.body.appendChild(el);
    document.body.classList.add("show-open");
    el.addEventListener("input", (ev) => {   // typing kg or reps for the set in the editor
      const k = ev.target.dataset && ev.target.dataset.sh;
      if (!k) return;
      const tg = showTarget();
      if (!tg) return;
      const set = tg.en.sets[tg.si];
      const n = num(ev.target.value);
      set[k] = k === "r" ? (n == null ? null : Math.round(n)) : n;
      showEdited();
    });
    updateShow(true);
    localCaption();
    clearInterval(capTimer);
    capTimer = setInterval(localCaption, 9000);
  }
  // The rest banner in the show: countdown and a draining bar, then GO! with the next set.
  function showRest() {
    const bar = $("#sh-restbar");
    if (!bar) return;
    const sh = $("#show");
    const left = S.rest.end ? Math.ceil((S.rest.end - Date.now()) / 1000) : 0;
    if (!S.rest.end) { bar.hidden = true; bar.classList.remove("go"); sh.classList.remove("resting"); return; }
    bar.hidden = false;
    if (left > 0) {
      bar.classList.remove("go");
      sh.classList.add("resting");
      $("#sh-rb-time").textContent = mmss(left);
      const tg = showTarget();
      $("#sh-rb-sub").textContent = `Rest${S.rest.label ? ` · ${S.rest.label}` : ""}${tg ? ` · next: ${tg.en.name}, set ${tg.si + 1}` : ""}`;
      bar.style.setProperty("--p", String(Math.max(0, Math.min(1, left / (S.rest.total || 1)))));
    } else if (!bar.classList.contains("go")) {
      sh.classList.remove("resting");
      bar.classList.add("go");
      $("#sh-rb-time").textContent = "GO!";
      const tg = showTarget();
      $("#sh-rb-sub").textContent = tg ? `${tg.en.name} · set ${tg.si + 1}` : "Next set";
      bar.style.setProperty("--p", "0");
      sh.classList.remove("flash"); void sh.offsetWidth; sh.classList.add("flash");   // time's up: a green flash over the show
    }
  }
  function showEdited() {   // a value changed in the show: save it, refresh totals; the workout re-renders on close
    S.showDirty = true;
    saveDraft();
    updateShow();
  }
  function closeShow() {
    clearInterval(capTimer);
    edKey = "";
    const el = $("#show");
    if (el) el.remove();
    document.body.classList.remove("show-open");
    if (S.showDirty) { S.showDirty = false; render(); }
  }
  function celebrate(m) {
    const b = $("#sh-burst");
    if (!b) return;
    const bits = ["🎉", "✨", "💪", "🔥", m[3], "⭐"];
    b.innerHTML = `<div class="sh-win">LIFTED ${esc(m[1].toUpperCase())}! ${m[3]}</div>` +
      Array.from({ length: 22 }, (_, i) => `<span style="left:${Math.round(Math.random() * 100)}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg">${bits[i % bits.length]}</span>`).join("");
    const st = $("#sh-lift");
    if (st) { st.classList.remove("won"); void st.offsetWidth; st.classList.add("won"); setTimeout(() => st.classList.remove("won"), 1300); }   // the next target then rises from the bottom
    setTimeout(() => { if (b) b.innerHTML = ""; }, 3200);
  }
  // The workout inside the show: every exercise with its sets; tap a set to edit it, ＋ adds one.
  function showPlanHTML() {
    const list = S.session.entries;
    const tg = showTarget();
    return list.map((en, ei) => {
      want(en.id);
      const doneN = en.sets.filter((x) => x.done).length;
      const chips = en.sets.map((x, si) => {
        const sel = tg && tg.ei === ei && tg.si === si;
        return `<button class="sp-chip${x.done ? " done" : ""}${sel ? " sel" : ""}" data-a="show-pick" data-v="${ei}:${si}" aria-label="Set ${si + 1}${x.done ? ", done" : ""}">
          <b>${si + 1}</b><span>${x.w ? fmtNum(x.w) : "BW"}×${x.r || "–"}</span></button>`;
      }).join("");
      return `<div class="sp-row${en.completed ? " complete" : ""}${tg && tg.ei === ei ? " cur" : ""}">
        <button class="sp-head" data-a="show-pick" data-v="${ei}:-1"><span class="sp-thumb" data-id="${esc(en.id)}">${imgTag(en.id, 0)}</span>
          <span class="sp-name">${esc(en.name)}</span><span class="sp-n">${en.completed ? "✓" : `${doneN}/${en.sets.length}`}</span></button>
        <div class="sp-chips">${chips}<button class="sp-chip add" data-a="show-addset" data-v="${ei}" aria-label="Add a set to ${esc(en.name)}">＋</button></div></div>`;
    }).join("") || `<p class="sh-none">No exercises yet.</p>`;
  }
  let edKey = "";
  function updateEditor() {
    const ed = $("#sh-ed");
    if (!ed) return;
    const tg = showTarget();
    if (!tg) { ed.innerHTML = `<p class="sh-alldone">All exercises complete 🎉</p>`; edKey = ""; return; }
    const set = tg.en.sets[tg.si];
    want(tg.en.id);
    const key = `${tg.en.id}:${tg.si}:${set.done}:${tg.en.sets.length}`;
    if (key !== edKey || !ed.firstElementChild) {   // also redraw if the editor is empty for any reason
      edKey = key;
      ed.innerHTML = `<div class="sh-ed-top">
          <button class="sh-mini-btn" data-a="show-pv" data-v="${esc(tg.en.id)}" aria-label="Preview ${esc(tg.en.name)}">
            <span class="stage sh-mini" data-frame="play">${imgTag(tg.en.id, 0, "f0")}${imgTag(tg.en.id, 1, "f1")}<span class="sh-mini-i">${esc(initials(tg.en.name))}</span></span>
            <span class="sh-mini-play" aria-hidden="true">▶</span></button>
          <div class="sh-ed-name"><button class="sh-ed-nb" data-a="show-pv" data-v="${esc(tg.en.id)}">${esc(tg.en.name)}</button><span>Set ${tg.si + 1} of ${tg.en.sets.length}${set.done ? " · logged" : ""}</span><span class="sh-rest" id="sh-rest"></span></div>
          <div class="sh-ed-nav"><button data-a="show-nav" data-v="-1" aria-label="Previous set"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-a="show-nav" data-v="1" aria-label="Next set"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
        <div class="sh-ed-row">
          <div class="sh-step"><button data-a="show-step" data-v="w:-1" aria-label="Less weight">−</button>
            <label><input data-sh="w" id="sh-w" inputmode="decimal" placeholder="Body" aria-label="Weight in ${UNIT}"><span>${UNIT}</span></label>
            <button data-a="show-step" data-v="w:1" aria-label="More weight">+</button></div>
          <div class="sh-step"><button data-a="show-step" data-v="r:-1" aria-label="Fewer reps">−</button>
            <label><input data-sh="r" id="sh-r" inputmode="numeric" placeholder="0" aria-label="Reps"><span>reps</span></label>
            <button data-a="show-step" data-v="r:1" aria-label="More reps">+</button></div></div>
        <button class="sh-log${set.done ? " undo" : ""}" id="sh-log" data-a="show-log"></button>`;
    }
    for (const [k, id] of [["w", "#sh-w"], ["r", "#sh-r"]]) {   // never overwrite what's being typed
      const inp = $(id);
      if (inp && document.activeElement !== inp) inp.value = set[k] == null ? "" : String(set[k]);
    }
    const log = $("#sh-log");
    if (log) {
      log.disabled = !set.done && !(set.r > 0);
      log.innerHTML = set.done ? `<b>↺ Undo set ${tg.si + 1}</b><span>It goes back to not done</span>`
        : !(set.r > 0) ? `<b>Enter reps</b><span>then log set ${tg.si + 1}</span>`
        : `<b>✓ Log set ${tg.si + 1}</b><span>${set.w ? `${fmtNum(set.w)} ${UNIT} × ` : ""}${set.r} reps</span>`;
    }
  }
  function updateShow(first) {
    const el = $("#show");
    if (!el || !S.session) return;
    const t = liveTotals(S.session);
    const m = milestone(t.kg);
    const set = (id, v) => { const x = $(id); if (x) x.textContent = v; };
    set("#sh-clock", clock(S.session.start));
    set("#sh-kg", fmtNum(Math.round(t.kg)));
    set("#sh-sets", t.sets);
    set("#sh-reps", t.reps);
    set("#sh-pace", t.kg ? fmtNum(Math.round(t.pace)) : "0");
    set("#sh-emo", m.next ? m.next[3] : "🏆");
    set("#sh-goal", m.next ? `${m.next[3]} ${cap(m.next[1].replace(/^an? /, ""))}: ${fmtNum(Math.round(t.kg))} / ${fmtNum(Math.round(m.nextIn))} ${UNIT} · ${Math.round(m.p * 100)}%` : `Past ${m.cur[1]}. Legendary.`);
    const fill = $("#sh-fill");
    if (fill) fill.style.width = `${Math.round(m.p * 100)}%`;
    const tgt = $("#sh-target");
    if (tgt) tgt.style.setProperty("--p", m.p.toFixed(3));
    const shelf = $("#sh-shelf");
    if (shelf) shelf.innerHTML = m.i < 0 ? "" : FUN.slice(0, m.i + 1).map((f) => `<span title="${esc(f[1])}">${f[3]}</span>`).join("");
    const plan = S.showPane === "plan";
    const lift = $("#sh-lift"), pl = $("#sh-plan"), pb = $("#sh-pane-btn");
    if (lift) lift.hidden = plan;
    if (pl) { pl.hidden = !plan; if (plan) { const y = pl.scrollTop; pl.innerHTML = showPlanHTML(); pl.scrollTop = y; } }
    if (pb) pb.innerHTML = plan ? `<span>${m.next ? m.next[3] : "🏆"}</span> Lift` : `<span>≡</span> Workout`;
    updateEditor();
    if (!first && S.showIdx != null && m.i > S.showIdx) {
      if (plan) { S.showPane = "lift"; return updateShow(); }   // show the moment it falls
      celebrate(FUN[m.i]);
      aiCaption("milestone");
    }
    S.showIdx = m.i;
  }

  function clock(start) {
    const sec = Math.max(0, Math.floor((Date.now() - new Date(start)) / 1000));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), ss = String(sec % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  }
  function wstatsInner(s) {
    let sets = 0, reps = 0, kg = 0;
    s.entries.forEach((en) => en.sets.forEach((x) => { if (x.done && x.r > 0) { sets++; reps += x.r; if (x.w) kg += x.w * x.r; } }));
    const doneEx = s.entries.filter((x) => x.completed).length;
    const idle = !sets && Date.now() - new Date(s.start) > 3 * 60000;   // clock running, nothing logged yet
    return `<div class="ws ws-time"><b id="wclock">${clock(s.start)}</b><span class="ws-tl">time<button class="ws-reset${S.armed === "clock" ? " armed" : ""}" data-a="clock-reset" aria-label="${S.armed === "clock" ? "Tap again to restart the clock" : "Restart the clock"}">${S.armed === "clock" ? "again" : "↺"}</button></span></div>
      <div class="ws"><b>${fmtNum(Math.round(kg))}</b><span>${UNIT} lifted</span></div>
      <div class="ws"><b>${sets}</b><span>${sets === 1 ? "set" : "sets"}</span></div>
      <div class="ws"><b>${reps}</b><span>reps</span></div>
      <div class="ws"><b>${doneEx}/${s.entries.length}</b><span>done</span></div>
      ${idle ? `<button class="ws-nudge" data-a="clock-now">⏱ No sets yet. <b>Start the clock now</b></button>` : ""}
      ${mbarHTML(kg)}`;
  }
  function updateWStats() {
    const el = $("#wstats");
    if (el && S.session) el.innerHTML = wstatsInner(S.session);
    updateShow();
  }

  // The whole card in view: below the pinned stats header, above the rest timer and the tabs. Scrolls only as far as needed.
  function revealCard(el) {
    const bar = document.querySelector("#app .wbar");
    const top = (bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0) + 8;
    const tabs = document.getElementById("tabs"), rest = document.getElementById("rest");
    let bottom = tabs && tabs.offsetHeight ? tabs.getBoundingClientRect().top : window.innerHeight;
    if (S.rest.end > Date.now()) bottom = Math.min(bottom, rest && !rest.hidden && rest.offsetHeight ? rest.getBoundingClientRect().top : bottom - 86);
    bottom -= 8;
    const r = el.getBoundingClientRect();
    const d = r.height > bottom - top || r.top < top ? r.top - top : r.bottom > bottom ? r.bottom - bottom : 0;
    if (Math.abs(d) >= 2) window.scrollBy({ top: d, behavior: "smooth" });
  }
  // iOS can move the page after we do (the keyboard closing, the view resizing, photos loading), so the card is checked
  // again over the next second, unless the user starts scrolling themselves.
  let revealTs = [], revealAt = 0, revealId = null, touchAt = 0;
  document.addEventListener("touchstart", () => { touchAt = Date.now(); }, { passive: true, capture: true });
  document.addEventListener("wheel", () => { touchAt = Date.now(); }, { passive: true, capture: true });
  function revealNow() {
    if (!revealId || touchAt > revealAt || Date.now() - revealAt > 1600 || S.tab !== "workout" || S.detailId) return;
    const el = [...document.querySelectorAll("#app .entry[data-id]")].find((x) => x.dataset.id === revealId);
    if (el && !el.classList.contains("done-row")) revealCard(el.closest(".duo") || el);
  }
  function revealSoon(id) {
    revealTs.forEach(clearTimeout);
    revealId = id; revealAt = Date.now();
    revealNow();
    revealTs = [250, 650, 1200].map((ms) => setTimeout(revealNow, ms));
  }
  if (window.visualViewport) window.visualViewport.addEventListener("resize", () => setTimeout(revealNow, 60));   // keyboard closing
  // Side-by-side cards: the same height, with their tops (name, notes) matched so the set rows line up too.
  function equalizeDuo() {
    document.querySelectorAll("#app .duo").forEach((d) => {
      const tops = [...d.querySelectorAll(".entry-top")];
      tops.forEach((t) => (t.style.minHeight = ""));
      const h = Math.max(...tops.map((t) => t.offsetHeight));
      tops.forEach((t) => (t.style.minHeight = h + "px"));
    });
  }
  window.addEventListener("resize", () => equalizeDuo());
  function renderWorkout() {
    const s = S.session;
    if (!s || !s.entries.length)
      return `<header class="bar"><h1 class="title">Workout</h1></header>
        <div class="empty">${IDLE_MARK}<p>No exercises yet. Pick the muscles you want to train and add exercises with <b>+</b>${S.ai.hasKey ? ", or let the AI coach build the whole workout" : ""}.</p>
        <button class="primary" data-a="go-muscles">Choose muscles</button>
        ${S.ai.hasKey && S.history.sessions.length ? `<button class="secondary ai" data-a="build-next-h">✨ Build next workout</button>` : ""}</div>`;
    const t = volume(s.entries.map((en) => ({ sets: en.sets.filter((x) => x.done) })));
    const cards = s.entries.map((en, ei) => {
      const grip = `<button class="drag" data-ei="${ei}" aria-label="Drag ${esc(en.name)} to reorder"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>`;
      if (en.completed) {
        const sum = entrySummary(en);
        const g = groupOf(en.id);
        const open = S.reviewIds.has(en.id);
        const when = en.startedAt ? new Date(en.startedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "";
        return `<section class="entry done-row${open ? " open" : ""}" data-ei="${ei}" data-id="${esc(en.id)}"><div class="done-line">${grip}
          <button class="done-main" data-a="review" data-v="${esc(en.id)}" aria-expanded="${open}" aria-label="${esc(en.name)}, completed. Tap to ${open ? "hide" : "see"} the sets.">
          <span class="ck">✓</span><b>${esc(en.name)}</b>
          <span class="dl-meta">${g ? `<i class="dot pl-${g.plate}" title="${g.label}"></i>` : ""}${esc(sum)}${g ? ` · ${g.label}` : ""}</span></button></div>
          ${open ? `<div class="done-detail">
            <div class="done-sets">${en.sets.filter((x) => x.done && x.r > 0).map((x, i) => `<span class="ds"><b>${i + 1}</b> ${x.w ? `${fmtNum(x.w)} ${UNIT} × ` : ""}${x.r}</span>`).join("")}</div>
            ${when ? `<p class="muted small">Started ${esc(when)}${en.doneAt ? `, completed ${esc(new Date(en.doneAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }))}` : ""}.</p>` : ""}
            <div class="done-acts"><button class="link" data-a="open" data-v="${esc(en.id)}">Exercise page ›</button>
            <button class="chip" data-a="reopen" data-v="${ei}">↺ Resume</button></div></div>` : ""}</section>`;
      }
      const last = lastSets(en.id);
      const started = inProgress(en);
      const focus = S.focusId === en.id;
      const nextIdx = upNextIndex(ei);
      const rows = en.sets.map((x, si) => `<div class="set-row${x.done ? " done" : ""}">
          <span class="n">${si + 1}</span>
          <input data-in="w" data-ei="${ei}" data-si="${si}" inputmode="decimal" placeholder="Body" value="${x.w == null ? "" : esc(x.w)}" aria-label="Set ${si + 1} weight in ${UNIT}">
          <input data-in="r" data-ei="${ei}" data-si="${si}" inputmode="numeric" placeholder="0" value="${x.r == null ? "" : esc(x.r)}" aria-label="Set ${si + 1} reps">
          <button class="tick" data-a="done" data-v="${ei}:${si}" aria-label="${x.done ? "Mark set as not done" : "Mark set as done"}">✓</button>
          <button class="x" data-a="rm-set" data-v="${ei}:${si}" aria-label="Remove set ${si + 1}">×</button></div>`).join("");
      if (!started) want(en.id);
      const idle = !started;   // not started: compact, the animated preview on the left
      return `<section class="entry${focus ? " focus" : ""}${started ? " active" : " idle"}" data-ei="${ei}" data-id="${esc(en.id)}">
        ${idle ? `<button class="stage card-pv" data-frame="play" data-a="preview" data-v="${esc(en.id)}" aria-label="Preview ${esc(en.name)}"><span class="card-pv-i">${esc(initials(en.name))}</span>${imgTag(en.id, 0, "f0")}${imgTag(en.id, 1, "f1")}<span class="card-pv-play" aria-hidden="true">▶</span></button><div class="idle-main">` : ""}<div class="entry-top">
        <p class="entry-status">${statusText(en)}</p>
        <div class="entry-head">${grip}<button class="entry-name" data-a="open" data-v="${esc(en.id)}">${esc(en.name)}</button>
        <button class="pv-btn" data-a="preview" data-v="${esc(en.id)}" aria-label="Preview ${esc(en.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
        ${en.between ? `<p class="small between-note">🏃 <b>Between sets:</b> ${esc(en.between)}</p>` : ""}
        ${en.note ? `<p class="small coach-note">✨ ${esc(en.note)}${en.rest ? ` ${en.between ? "Allow" : "Rest"} ${en.rest} s.` : ""}</p>` : ""}
        ${last ? `<p class="muted small">Last time, ${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : `<p class="muted small">First time logging this one.</p>`}</div>
        <div class="set-row head"><span>Set</span><span>${UNIT}</span><span>Reps</span><span></span><span></span></div>
        ${rows}${idle ? "</div>" : ""}
        <div class="entry-actions">
          <button class="ea-btn ea-rm ea-left${S.armed === "rm" + ei ? " armed" : ""}" data-a="rm-entry" data-v="${ei}" aria-label="${S.armed === "rm" + ei ? "Tap again to remove" : "Remove"} ${esc(en.name)}"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9L17.5 7M10 11v5.5M14 11v5.5"/></svg></span><span class="ea-t">${S.armed === "rm" + ei ? "Tap again" : "Remove"}</span></button>
          <div class="ea-mid"><button class="ea-btn ea-add" data-a="add-set" data-v="${ei}" aria-label="Add a set to ${esc(en.name)}"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span class="ea-t">Add set</span></button>
          ${nextIdx !== ei && !started ? `<button class="ea-btn ea-up" data-a="up-next" data-v="${ei}" aria-label="Do ${esc(en.name)} next"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="ea-t">Up next</span></button>` : ""}</div>
          <button class="ea-btn ea-done cmp-btn" data-a="complete" data-v="${ei}" aria-label="Complete ${esc(en.name)}" title="Complete exercise"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ea-t">Complete</span></button></div></section>`;
    });
    // Two exercises in progress next to each other sit side by side, so both fit on screen without scrolling.
    const live = s.entries.map((en) => !en.completed && inProgress(en));
    const half = (ei) => cards[ei].replace('<section class="entry', '<section class="entry half');
    let entries = "";
    for (let ei = 0; ei < cards.length; ei++) {
      if (live[ei] && live[ei + 1]) { entries += `<div class="duo">${half(ei)}${half(ei + 1)}</div>`; ei++; }
      else entries += cards[ei];
    }
    return `<header class="bar wbar"><h1 class="title">${esc(s.title || "Workout")}</h1><button class="hbtn" data-a="add-ex">＋ Add exercises</button>
        <div class="wstats" id="wstats" aria-live="off">${wstatsInner(s)}</div></header>
      <p class="muted small" id="totals">Tap ✓ after each set and the green circle to complete an exercise; drag ⠿ to reorder.</p>
      ${entries}
      <button class="secondary" data-a="add-ex">＋ Add exercises</button>
      ${s.entries.length ? (tplById(s.templateId)
        ? `<button class="secondary tpl-save" data-a="tpl-update">★ Update “${esc(tplById(s.templateId).name)}”</button>`
        : `<button class="secondary tpl-save" data-a="tpl-save-cur">★ Save as workout</button>`) : ""}
      <button class="primary${S.armed === "finish" ? " armed" : ""}" data-a="finish">${S.armed === "finish" ? "Tap again to save" : "Finish workout"}</button>
      <button class="link danger${S.armed === "discard" ? " armed" : ""}" data-a="discard">${S.armed === "discard" ? "Tap again to discard" : "Discard workout"}</button>`;
  }

  // ------------------------------------------------ calendar, history, progress
  const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  function sessionGroups(s) {
    const keys = new Set();
    s.entries.forEach((en) => { const g = groupOf(en.id); if (g) keys.add(g.key); });
    if (!keys.size) (s.groups || []).forEach((k) => keys.add(k));
    return GROUPS.filter((g) => keys.has(g.key));
  }
  const dotsFor = (groups) => groups.map((g) => `<i class="dot pl-${g.plate}" title="${g.label}"></i>`).join("");
  function focusDay(iso) {
    const d = new Date(iso);
    S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: ymd(d) };
    S.histView = "calendar";
  }
  function ensureCal() {
    if (S.cal) return;
    const latest = sessionsDesc()[0];
    const now = new Date();
    const inMonth = latest && new Date(latest.start).getMonth() === now.getMonth() && new Date(latest.start).getFullYear() === now.getFullYear();
    S.cal = { y: now.getFullYear(), m: now.getMonth(), sel: inMonth ? ymd(latest.start) : null };
  }

  function sessCard(s, forceOpen) {
    const v = volume(s.entries);
    const open = forceOpen || S.openSession === s.id;
    return `<section class="sess${open ? " open" : ""}">
      <button class="sess-head" data-a="sess" data-v="${esc(s.id)}" aria-expanded="${open}">
        <span><b>${esc(day(s.start))}${s.ai ? ' <i class="ai-mark" title="Analyzed by AI coach">✨</i>' : ""}</b><span class="muted small">${s.title ? `${esc(s.title)}, ` : ""}${s.end ? `${minutesBetween(s.start, s.end)} min, ` : ""}${plural(s.entries.length, "exercise")}, ${plural(v.n, "set")}${v.v ? `, ${fmtNum(v.v)} ${UNIT}` : ""}</span></span>
        <span class="dots">${dotsFor(sessionGroups(s))}</span></button>
      ${open ? `<div class="sess-body">${s.entries.map((en) => `<div class="sess-ex">
          <button class="entry-name" data-a="open" data-v="${esc(en.id)}">${esc(en.name)}</button>
          <span class="muted small">${esc(fmtSets(en.sets))}</span></div>`).join("")}
        ${rpeRow(s)}
        ${renderAnalysis(s)}
        ${sessionsDesc()[0] && sessionsDesc()[0].id === s.id ? nextCard(true) : ""}
        ${renderStrava(s)}
        <div class="row"><button class="link" data-a="repeat" data-v="${esc(s.id)}">Repeat this workout</button>
        ${tplById(s.templateId) ? `<span class="muted small">★ ${esc(tplById(s.templateId).name)}</span>` : `<button class="link" data-a="tpl-save-sess" data-v="${esc(s.id)}">★ Save as workout</button>`}
        <button class="link danger${S.armed === "del" + s.id ? " armed" : ""}" data-a="del-sess" data-v="${esc(s.id)}">${S.armed === "del" + s.id ? "Tap to delete" : "Delete"}</button></div></div>` : ""}
    </section>`;
  }

  function renderCalendar(ss) {
    ensureCal();
    const { y, m, sel } = S.cal;
    const first = new Date(y, m, 1);
    const pad = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const byDay = {};
    ss.forEach((s) => { const k = ymd(s.start); (byDay[k] = byDay[k] || []).push(s); });
    const todayK = ymd(new Date());
    const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "narrow" }));
    let cells = "";
    for (let i = 0; i < pad; i++) cells += `<div class="cd blank" aria-hidden="true"></div>`;
    for (let d = 1; d <= days; d++) {
      const k = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const list = byDay[k];
      const groups = list ? GROUPS.filter((g) => list.some((s) => sessionGroups(s).includes(g))) : [];
      cells += `<button class="cd${list ? " has" : ""}${k === todayK ? " today" : ""}${k === sel ? " sel" : ""}" data-a="cal-day" data-v="${k}" ${list ? "" : "disabled"}
        aria-label="${esc(new Date(y, m, d).toLocaleDateString(undefined, { day: "numeric", month: "long" }))}${list ? `: ${groups.map((g) => g.label).join(", ")}` : ""}">
        <span class="cd-n">${d}</span><span class="cd-dots">${dotsFor(groups.slice(0, 4))}${groups.length > 4 ? `<span class="cd-more">+${groups.length - 4}</span>` : ""}</span></button>`;
    }
    const monthSessions = ss.filter((s) => { const d = new Date(s.start); return d.getFullYear() === y && d.getMonth() === m; });
    const mv = volume(monthSessions.flatMap((s) => s.entries));
    const trainedDays = new Set(monthSessions.map((s) => ymd(s.start))).size;
    const groupDays = GROUPS.map((g) => ({ g, n: new Set(monthSessions.filter((s) => sessionGroups(s).includes(g)).map((s) => ymd(s.start))).size }));
    const monthName = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const selList = sel && byDay[sel] ? byDay[sel] : null;
    const isCurrent = y === new Date().getFullYear() && m === new Date().getMonth();
    return `<div class="cal">
        <div class="cal-head"><button class="cal-nav" data-a="cal-prev" aria-label="Previous month">‹</button><b>${esc(monthName)}</b>
        <button class="cal-nav" data-a="cal-next" aria-label="Next month" ${isCurrent ? "disabled" : ""}>›</button></div>
        <div class="cal-grid">${weekdays.map((w) => `<span class="cal-wd">${esc(w)}</span>`).join("")}${cells}</div>
      </div>
      <p class="small month-sum">${monthSessions.length ? `${esc(monthName.split(" ")[0])}: ${plural(monthSessions.length, "workout")} on ${plural(trainedDays, "day")}, ${plural(mv.n, "set")}${mv.v ? `, ${fmtNum(mv.v)} ${UNIT} lifted` : ""}.` : "No workouts this month yet."}</p>
      ${monthSessions.length ? `<div class="legend">${groupDays.map(({ g, n }) => `<span class="lg${n ? "" : " zero"}"><i class="dot pl-${g.plate}"></i>${g.label} <b>${n}</b></span>`).join("")}</div>
      <p class="muted small">Dots show the muscle groups trained that day; numbers count training days this month.</p>` : ""}
      ${selList ? selList.map((s2) => sessCard(s2, true)).join("") : monthSessions.length ? `<p class="empty-line">Tap a day with dots to see the workout.</p>` : ""}`;
  }

  function renderHistory() {
    const ss = sessionsDesc();
    const head = `<header class="bar"><h1 class="title">History</h1>${ss.length ? nextButton() : ""}</header>`;
    if (!ss.length) return head + `<div class="empty"><p>Finished workouts show up here, with every set you logged.</p></div>`;
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const week = ss.filter((s) => new Date(s.start) >= monday);
    const wv = volume(week.flatMap((s) => s.entries));
    const summary = week.length
      ? `This week: ${plural(week.length, "workout")}, ${plural(wv.n, "set")}${wv.v ? `, ${fmtNum(wv.v)} ${UNIT} lifted` : ""}.`
      : "No workouts yet this week.";
    const seg = `<div class="seg seg2"><button data-a="hist-view" data-v="calendar" aria-pressed="${S.histView === "calendar"}">Calendar</button>
      <button data-a="hist-view" data-v="list" aria-pressed="${S.histView === "list"}">List</button></div>`;
    return head + `<p class="lead">${esc(summary)}</p>` + seg + (S.histView === "calendar" ? renderCalendar(ss) : ss.map((s) => sessCard(s)).join("")) +
      `<button class="link" data-a="export">Export CSV</button>`;
  }

  function weekStart(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  // ------------------------------------------------ Body tab: profile, physique overview, risks, sport paths, AI report
  // The profile stays in body-profile.json on this iPhone; it goes to the AI provider only when you ask for
  // a report, except injuries or limits, which also go with every AI workout you build.
  const SPORTS = [
    { key: "run", icon: "🏃", label: "Running", goal: "run", groups: ["glutes", "legs", "core"], legs: true,
      focus: "single-leg strength, glutes, calves and core for a stable, economical stride",
      lifts: "split squats, step-ups, hip thrusts, Romanian deadlifts, calf raises, side planks",
      watch: "Keep heavy leg days 48 hours away from long runs and intervals. Add weekly distance by about 10% at most." },
    { key: "trail", icon: "⛰️", label: "Trail & hiking", goal: "run", groups: ["legs", "glutes", "core"], legs: true,
      focus: "quads that cope with long downhills, strong ankles and hips",
      lifts: "slow step-downs, lunges, single-leg deadlifts, calf raises, farmer carries",
      watch: "Downhills hammer the knees: slow lowering (eccentric) squats and step-downs before a hilly race." },
    { key: "sprint", icon: "⚡", label: "Sprinting", goal: "sprint", groups: ["glutes", "legs", "core"], legs: true,
      focus: "explosive hip extension and hamstrings that can take top speed",
      lifts: "hip thrusts, Romanian or trap-bar deadlifts, jump squats, Nordic curls, calf raises",
      watch: "Hamstrings are the usual weak spot: eccentric hamstring work and a full warm-up every time." },
    { key: "bike", icon: "🚴", label: "Cycling", goal: "strength", groups: ["legs", "glutes", "back", "core"], legs: false,
      focus: "leg drive, hip strength and an upper back that holds the position for hours",
      lifts: "squats, Bulgarian split squats, hip thrusts, rows, back extensions, planks",
      watch: "Cycling has no impact, so bones get little load: keep some heavy or jumping work, and open up the hips and chest." },
    { key: "swim", icon: "🏊", label: "Swimming", goal: "strength", groups: ["back", "shoulders", "core"], legs: false,
      focus: "lats, rotator cuff and shoulder stability, and a core that keeps the body flat in the water",
      lifts: "pull-ups or pulldowns, rows, face pulls, external rotations, planks",
      watch: "Lots of swimming plus heavy pressing strains the shoulders: keep pulling ahead of pushing." },
    { key: "tri", icon: "🏅", label: "Triathlon", goal: "run", groups: ["legs", "glutes", "back", "core"], legs: true,
      focus: "durable legs for the run off the bike, and shoulders and back for the swim",
      lifts: "split squats, hip thrusts, Romanian deadlifts, rows, pull-ups, face pulls, calf raises",
      watch: "Three sports already load you a lot: 2 short strength sessions a week, lighter in race weeks." },
    { key: "team", icon: "⚽", label: "Team sports", goal: "sprint", groups: ["legs", "glutes", "core"], legs: true,
      focus: "acceleration, changes of direction and knees and ankles that hold up",
      lifts: "split squats, lateral lunges, hip thrusts, Nordic curls, Copenhagen planks",
      watch: "Groin and hamstring strains are common: Copenhagen planks and Nordic curls help prevent them." },
    { key: "racket", icon: "🎾", label: "Racket sports", goal: "sprint", groups: ["shoulders", "core", "legs"], legs: true,
      focus: "rotational power, shoulder health and quick footwork",
      lifts: "lunges, lateral lunges, cable or band rotations, face pulls, external rotations, wrist curls",
      watch: "It's one-sided: train the other side too, and look after the elbow and rotator cuff." },
    { key: "ski", icon: "⛷️", label: "Skiing", goal: "strength", groups: ["legs", "glutes", "core"], legs: true,
      focus: "quad endurance, knee stability and strong hips",
      lifts: "wall sits, squats, lateral lunges, single-leg deadlifts, side planks",
      watch: "Knee ligaments carry the risk: single-leg and side-to-side work in the weeks before the season." },
    { key: "climb", icon: "🧗", label: "Climbing", goal: "strength", groups: ["back", "arms", "core", "shoulders"], legs: false,
      focus: "pulling strength and grip, and enough pushing to balance it",
      lifts: "pull-ups, rows, dead hangs, push-ups, overhead press, reverse wrist curls",
      watch: "Climbing is all pulling: add pushing and external rotation to protect shoulders and elbows." },
    { key: "fight", icon: "🥊", label: "Martial arts", goal: "sprint", groups: ["core", "shoulders", "legs", "back"], legs: true,
      focus: "rotational power, neck and shoulder resilience, and conditioning",
      lifts: "deadlifts, cable chops, push presses, rows, neck work, farmer carries",
      watch: "Keep heavy lifting away from hard sparring days." },
    { key: "row", icon: "🚣", label: "Rowing", goal: "strength", groups: ["back", "legs", "glutes", "core"], legs: true,
      focus: "leg drive, posterior chain and a lower back that can take the volume",
      lifts: "deadlifts, squats, rows, back extensions, planks",
      watch: "The lower back takes the load: brace well and add deadlift volume slowly." },
    { key: "lift", icon: "🏋️", label: "Strength sports", goal: "strength", groups: ["legs", "back", "chest"], legs: true,
      focus: "the big lifts, built with heavy, low-rep sets and enough recovery",
      lifts: "squats, deadlifts, bench press, overhead press, rows",
      watch: "Lower back and shoulders: progress weight in small steps and keep form tight near the top end." },
    { key: "bb", icon: "🏆", label: "Bodybuilding", goal: "bb", groups: ["chest", "back", "shoulders", "arms"], legs: false,
      focus: "muscle and symmetry, every group 10–20 hard sets a week",
      lifts: "presses, rows, pulldowns, side raises, curls, extensions, squats, leg curls",
      watch: "Lagging groups and joints: rotate angles and don't let one muscle run far ahead." },
    { key: "gen", icon: "❤️", label: "General fitness", goal: "look", groups: ["legs", "back", "chest", "core"], legs: true,
      focus: "all-round strength, posture and staying injury-free",
      lifts: "squats, deadlifts, push-ups, rows, overhead press, planks",
      watch: "Balance: every big muscle group at least twice a week, and some cardio." },
  ];
  const sportOf = (k) => SPORTS.find((x) => x.key === k);
  // Field: [label, unit, min, max, how much it sharpens the report, why it helps]
  const BF = {
    age: ["Age", "years", 12, 100, 14, "Recovery, VO2 max norms and safe intensity all change with age."],
    height: ["Height", "cm", 120, 230, 8, "With weight, gives BMI and strength relative to your size."],
    weight: ["Weight", UNIT, 30, 300, 14, "Turns your lifts into strength per kilo of bodyweight."],
    vo2: ["VO2 max", "ml/kg/min", 15, 90, 10, "Your aerobic level: the key number for running and endurance advice. Garmin: Performance stats › VO2 max."],
    rhr: ["Resting heart rate", "bpm", 30, 130, 6, "Fitness and recovery signal; Garmin shows it daily."],
    maxHr: ["Max heart rate", "bpm", 120, 230, 3, "Sets your heart-rate zones for cardio advice."],
    bodyFat: ["Body fat", "%", 3, 60, 8, "Tells muscle from fat, which BMI can't."],
    waist: ["Waist", "cm", 50, 180, 4, "A simple health marker that works when BMI misleads."],
    sleep: ["Sleep", "h a night", 3, 12, 4, "Recovery: short sleep changes how hard you should train."],
    years: ["Years lifting", "years", 0, 60, 5, "Beginners and veterans progress very differently."],
    days: ["Training days", "a week", 1, 7, 4, "How many sessions the plan can use."],
  };
  const LBS = UNIT === "lb";
  const bodyP = () => S.body.profile || (S.body.profile = {});
  const wKg = (p) => (p.weight ? (LBS ? p.weight * 0.45359237 : p.weight) : null);
  function bmiOf(p) {
    const kg = wKg(p);
    if (!kg || !p.height) return null;
    const v = kg / Math.pow(p.height / 100, 2);
    const cat = v < 18.5 ? ["Underweight", "warn"] : v < 25 ? ["Healthy range", "good"] : v < 30 ? ["Overweight", "warn"] : ["Obese range", "bad"];
    return { v, cat: cat[0], tone: cat[1] };
  }
  // VO2 max, approximate ratings from common fitness norms (ml/kg/min): poor < a, fair < b, good < c, excellent < d, superior ≥ d
  const VO2N = { m: [[30, 38, 42, 46, 51], [40, 36, 40, 44, 48], [50, 34, 38, 42, 46], [60, 31, 35, 39, 43], [200, 28, 32, 36, 40]],
                 f: [[30, 32, 36, 40, 44], [40, 30, 34, 38, 42], [50, 28, 32, 36, 40], [60, 25, 29, 33, 37], [200, 23, 27, 31, 35]] };
  function vo2Of(p) {
    if (!p.vo2) return null;
    if (!p.age || !VO2N[p.sex]) return { v: p.vo2, cat: "", tone: "" };
    const row = VO2N[p.sex].find((r) => p.age < r[0]);
    const i = row.slice(1).findIndex((t) => p.vo2 < t);
    const cat = ["Poor", "Fair", "Good", "Excellent", "Superior"][i < 0 ? 4 : i];
    return { v: p.vo2, cat: `${cat} for your age`, tone: i < 0 || i >= 2 ? "good" : i === 1 ? "warn" : "bad" };
  }
  // Strength standards for the barbell lifts, as multiples of bodyweight (novice / intermediate / advanced)
  const LIFTS = [
    { key: "squat", label: "Squat", re: /squat/i, not: /jump|sissy|wall|pistol|air/i, std: /^barbell (full |back )?squat/i, m: [0.75, 1.25, 1.75], f: [0.5, 1, 1.4] },
    { key: "dead", label: "Deadlift", re: /deadlift/i, not: /^$/, std: /^barbell deadlift/i, m: [1, 1.5, 2], f: [0.75, 1.25, 1.6] },
    { key: "bench", label: "Bench press", re: /bench press/i, not: /^$/, std: /^barbell bench press/i, m: [0.5, 1, 1.5], f: [0.3, 0.6, 0.9] },
    { key: "ohp", label: "Overhead press", re: /(shoulder|overhead|military) press|push press/i, not: /machine/i, std: /^(barbell (shoulder|overhead) press|standing military press|military press)/i, m: [0.4, 0.65, 0.9], f: [0.25, 0.45, 0.65] },
    { key: "row", label: "Row", re: /\brow\b/i, not: /upright/i, std: null },
    { key: "pull", label: "Pull-up / pulldown", re: /pull-?up|chin-?up|pulldown/i, not: /^$/, std: null },
  ];
  function bodyStats() {
    const p = bodyP(), ss = S.history.sessions, now = Date.now(), D = 864e5;
    const within = (s, a, b) => { const t = now - Date.parse(s.start); return t >= a * D && t < b * D; };
    const setsBy = (a, b) => {
      const o = Object.fromEntries(GROUP_KEYS.map((k) => [k, 0]));
      ss.filter((s) => within(s, a, b)).forEach((s) => s.entries.forEach((en) => { const g = groupOf(en.id); if (g) o[g.key] += en.sets.length; }));
      return o;
    };
    const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    const w28 = setsBy(0, 28), w7 = setsBy(0, 7), prev = setsBy(7, 35);
    const n28 = ss.filter((s) => within(s, 0, 28)).length, n7 = ss.filter((s) => within(s, 0, 7)).length;
    const acute = sum(w7), chronic = sum(prev) / 4;
    const push = w28.chest + w28.shoulders, pull = w28.back;
    const upper = w28.chest + w28.back + w28.shoulders + w28.arms, lower = w28.legs + w28.glutes;
    const last = sessionsDesc()[0];
    const daysOff = last ? Math.floor((now - Date.parse(last.start)) / D) : null;
    const lastBy = {};
    ss.forEach((s) => s.entries.forEach((en) => { const g = groupOf(en.id); if (g && (!lastBy[g.key] || s.start > lastBy[g.key])) lastBy[g.key] = s.start; }));
    const since = (k) => (lastBy[k] ? Math.floor((now - Date.parse(lastBy[k])) / D) : null);
    // best estimated max per lift pattern, last 120 days
    const bw = p.weight || null;
    const lifts = LIFTS.map((L) => {
      let best = null;
      ss.filter((s) => within(s, 0, 120)).forEach((s) => s.entries.forEach((en) => {
        if (!L.re.test(en.name) || L.not.test(en.name) || !en.sets.length) return;
        const wt = en.sets.some((x) => x.w);
        const v = Math.max(...en.sets.map(e1rm));
        const cand = { name: en.name, id: en.id, v, weighted: wt, db: /dumbbell/i.test(en.name), std: !!(L.std && L.std.test(en.name)) };
        if (!best || (cand.weighted && !best.weighted) || (cand.weighted === best.weighted && (cand.std && !best.std || cand.std === best.std && v > best.v))) best = cand;
      }));
      if (!best) return null;
      const x = best.weighted && bw ? best.v / bw : null;
      let level = null;
      if (x != null && best.std && (p.sex === "m" || p.sex === "f")) {
        const t = L[p.sex];
        level = ["Beginner", "Novice", "Intermediate", "Advanced"][t.filter((q) => x >= q).length];
      }
      return { L, ...best, x, level };
    }).filter(Boolean);
    const durs = ss.filter((s) => within(s, 0, 56) && s.end).map((s) => minutesBetween(s.start, s.end));
    return {
      w28, w7, n28, n7, acute, chronic, acwr: chronic >= 6 ? acute / chronic : null,
      push, pull, upper, lower, daysOff, since, lifts, total: ss.length,
      perWeek: n28 / 4, setsWeek: sum(w28) / 4,
      minutes: durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : null,
    };
  }
  const bodySports = () => (S.body.profile.sports || []).filter((x) => sportOf(x.k));
  function bodyRisks(st) {
    const p = bodyP(), out = [];
    const add = (lvl, title, text) => out.push({ lvl, title, text });
    const sp = bodySports();
    const L = loadStats(), useLoad = L.acts > 0 || L.items.some((x) => x.k === "gym" && !x.est);   // once effort is known, load replaces set counts
    if (useLoad) loadRisks(L, add);
    if (!useLoad && st.acwr && st.acwr > 1.5) add("med", "Training load jumped",
      `${plural(st.acute, "set")} in the last 7 days, about ${(Math.round(st.acwr * 10) / 10).toLocaleString()}× your usual week. Big jumps are when strains happen; keep next week nearer ${Math.round(st.chronic * 1.2)} sets.`);
    if (st.n7 >= 6) add("med", "Hardly any rest days", `${plural(st.n7, "workout")} in 7 days. Muscles grow and tendons adapt on rest days; take at least one or two a week.`);
    if (st.push >= 16 && st.push > 1.6 * Math.max(1, st.pull)) add("med", "Much more pushing than pulling",
      `${st.push} chest and shoulder sets against ${st.pull} back sets in 4 weeks. Lots of pressing with little rowing is linked to shoulder pain and rounded posture; add rows, pulldowns and face pulls.`);
    const legWk = (st.w28.legs + st.w28.glutes) / 4;
    const legSport = sp.map((x) => sportOf(x.k)).find((x) => x.legs && ["run", "trail", "sprint", "tri", "team"].includes(x.key));
    if (legSport && st.n28 >= 2 && legWk < 6) add("high", `Legs under-trained for ${legSport.label.toLowerCase()}`,
      `About ${Math.round(legWk)} leg and glute sets a week. Strength work cuts running injuries (knees, Achilles, calves); aim for 8–12 sets a week, split over two sessions.`);
    else if (st.n28 >= 4 && st.upper > 3 * Math.max(1, st.lower)) add("med", "Upper body far ahead of legs",
      `${st.upper} upper-body sets against ${st.lower} for legs and glutes in 4 weeks. Legs carry you, and skipping them shows in strength and balance.`);
    const core = st.since("core");
    if (st.n28 >= 4 && (core == null || core > 21)) add("low", "Core skipped", core == null ? "No core work logged yet. A stable trunk protects the lower back in every lift and sport." : `No core work for ${core} days. A stable trunk protects the lower back in every lift and sport.`);
    const over = st.n28 ? muscleInsights().rows.filter((r) => r.status === "over").map((r) => r.g.label) : [];
    if (over.length) add("low", `${over.join(" and ")} above target this week`, "More sets than your goal needs. Fine once in a while; if it keeps happening, give those muscles more rest.");
    const bmi = bmiOf(p);
    if (bmi && bmi.v >= 30) add("med", "BMI in the obese range", `BMI ${bmi.v.toFixed(1)}. If you carry a lot of muscle, BMI overstates fat, so body fat or waist tells more. If not, joint-friendly cardio and steady strength work help most.`);
    else if (bmi && bmi.v < 18.5) add("med", "BMI below the healthy range", `BMI ${bmi.v.toFixed(1)}. Eat enough, protein especially, to support training and recovery.`);
    if (p.waist && ((p.sex === "m" && p.waist >= 102) || (p.sex === "f" && p.waist >= 88))) add("med", "Large waist", `${p.waist} cm is above the usual health cut-off. It's linked to heart and metabolic risk; worth discussing with a doctor.`);
    if (p.rhr && p.rhr >= 90) add("high", "High resting heart rate", `${p.rhr} bpm at rest is high. Check it with a doctor before hard training.`);
    if (p.sleep && p.sleep < 6) add("med", "Short sleep", `About ${p.sleep} hours a night. Recovery suffers below 7; keep the hardest sessions for well-rested days.`);
    if (p.age >= 50 && st.n28 >= 2 && legWk < 4) add("med", "Legs and bones need load after 50", "Muscle and bone are lost faster with age; heavy-ish leg work twice a week is the best defence.");
    const hrs = sp.reduce((a, x) => a + (+x.h || 0), 0);
    if (hrs + st.perWeek * ((st.minutes || 50) / 60) > 14) add("low", "Big total training week", `About ${Math.round(hrs + st.perWeek * ((st.minutes || 50) / 60))} hours a week across your sports and the gym. Plan an easier week every 3–5 weeks.`);
    if (st.daysOff != null && st.daysOff >= 14) add("low", "Coming back after a break", `Last workout ${st.daysOff} days ago. Start around 70% of your old weights and build back over two weeks.`);
    if (p.injuries) add("low", "Injury or limit noted", `"${p.injuries}". Check exercises that load it with a physio; the AI report works around it.`);
    const rank = { high: 0, med: 1, low: 2 };
    return out.sort((a, b) => rank[a.lvl] - rank[b.lvl]);
  }
  function bodyAccuracy(st) {
    const p = bodyP();
    const has = (k) => p[k] != null && p[k] !== "";
    let got = 0, all = 0;
    const missing = [];
    Object.entries(BF).forEach(([k, f]) => { all += f[4]; if (has(k)) got += f[4]; else missing.push({ k, label: f[0], why: f[5], w: f[4] }); });
    all += 10; if (p.sex === "m" || p.sex === "f") got += 10; else missing.push({ k: "sex", label: "Sex", why: "Strength and VO2 max norms differ for men and women.", w: 10 });
    all += 8; if (bodySports().length) got += 8; else missing.push({ k: "sports", label: "Your sports", why: "Each sport gets its own path.", w: 8 });
    all += 20; got += 20 * Math.min(1, st.total / 12);
    return { pct: Math.round((100 * got) / all), missing: missing.sort((a, b) => b.w - a.w) };
  }
  const bodyBasics = () => { const p = bodyP(); return p.age && p.height && p.weight && (p.sex === "m" || p.sex === "f"); };
  function saveBody() { send("body", { body: S.body }); }
  function flushBody() {   // a field still being typed in counts before a tap re-renders the page
    const a = document.activeElement;
    if (a && a.dataset && a.dataset.bf) bodySet(a.dataset.bf, a.value);
  }
  function bodySet(k, raw) {
    const p = bodyP();
    if (k === "injuries" || k === "event") { p[k] = String(raw || "").trim().slice(0, 200) || undefined; }
    else if (k.startsWith("h:")) {
      const x = (p.sports || []).find((y) => y.k === k.slice(2));
      const n = num(raw);
      if (x) x.h = n == null ? undefined : Math.max(0, Math.min(40, Math.round(n * 2) / 2));
    } else if (BF[k]) {
      const n = num(raw), f = BF[k];
      if (n == null) delete p[k];
      else if (n < f[2] || n > f[3]) { toast(`${f[0]} should be between ${f[2]} and ${f[3]} ${f[1]}.`, true); return false; }
      else p[k] = ["age", "rhr", "maxHr", "days", "height", "waist"].includes(k) ? Math.round(n) : Math.round(n * 10) / 10;
    } else return false;
    S.body.pAt = new Date().toISOString();
    saveBody();
    const b = $("#bf-bmi"), m = bmiOf(p);
    if (b) b.textContent = m ? `BMI ${m.v.toFixed(1)}, ${m.cat.toLowerCase()}` : "";
    return true;
  }

  const BODY_INSTRUCTIONS = [
    "You are an experienced strength and conditioning coach writing a physique and training report for one person who trains at home with this app.",
    "Base everything on their profile, the sports they do and their logged training. Be specific: name muscle groups, exercises, sets, reps and weeks, and use their numbers.",
    "Give one sport_paths entry for each sport in sport_profiles, using the sport's name exactly as given; if the list is empty, give one path for their app goal. Each sport needs different priorities, volume and timing around its sessions (for example no heavy legs the day before a long run).",
    "risks: only real ones that the data supports (imbalances, load jumps, recovery, age, BMI, waist, resting heart rate, injuries they mention). This is not a diagnosis; when something needs a doctor or physio, say so plainly. Don't repeat app_flags word for word, but you may confirm or refine them.",
    "training_load scores every session, gym or sport, as minutes × effort (1–10); use it to judge total load, recovery and the easy/hard balance (about 80% easy for endurance), and say if they should rate more gym workouts.",
    "BMI and VO2 max ratings are rough; say when body fat or waist would tell more. more_data: up to 3 measurements that would improve the next report most, and why.",
    "Plain, friendly English, short sentences, no markdown. Weights in the unit given.",
  ].join(" ");
  const BODY_SCHEMA = {
    type: "object",
    properties: {
      headline: { type: "string", description: "one-line verdict, under 90 characters" },
      overview: { type: "string", description: "2–4 sentences on overall physique, strength, conditioning and training" },
      areas: { type: "array", description: "3–6 areas such as upper body strength, lower body, core, conditioning, balance, consistency", items: { type: "object", properties: { area: { type: "string" }, status: { type: "string", enum: ["strong", "ok", "weak"] }, note: { type: "string" } }, required: ["area", "status", "note"] } },
      improvements: { type: "array", description: "3–5, most important first", items: { type: "object", properties: { title: { type: "string" }, detail: { type: "string" }, priority: { type: "string", enum: ["high", "medium", "low"] } }, required: ["title", "detail", "priority"] } },
      risks: { type: "array", description: "0–4", items: { type: "object", properties: { title: { type: "string" }, detail: { type: "string" }, level: { type: "string", enum: ["high", "medium", "low"] } }, required: ["title", "detail", "level"] } },
      sport_paths: { type: "array", items: { type: "object", properties: {
        sport: { type: "string" }, priority: { type: "string", description: "what matters most for this sport right now" },
        weekly: { type: "string", description: "how to fit strength around this sport in a week" },
        key_exercises: { type: "array", items: { type: "string" } }, avoid: { type: "string" } }, required: ["sport", "priority", "weekly", "key_exercises", "avoid"] } },
      next_4_weeks: { type: "string", description: "a concrete 4-week focus, 2–4 sentences" },
      more_data: { type: "array", items: { type: "object", properties: { param: { type: "string" }, why: { type: "string" } }, required: ["param", "why"] } },
    },
    required: ["headline", "overview", "areas", "improvements", "risks", "sport_paths", "next_4_weeks", "more_data"],
  };
  function bodyInput() {
    const p = bodyP(), st = bodyStats(), bmi = bmiOf(p), vo2 = vo2Of(p);
    const r1 = (v) => Math.round(v * 10) / 10;
    const thisWeek = weekStart(new Date());
    const weekly = Array.from({ length: 12 }, (_, i) => {
      const a = new Date(thisWeek); a.setDate(a.getDate() - 7 * (11 - i));
      const b = new Date(a); b.setDate(b.getDate() + 7);
      return S.history.sessions.filter((s) => new Date(s.start) >= a && new Date(s.start) < b).reduce((n, s) => n + s.entries.reduce((m, en) => m + en.sets.length, 0), 0);
    });
    const first = [...S.history.sessions].sort((a, b) => a.start.localeCompare(b.start))[0];
    return {
      today: isoDay(new Date()),
      profile: {
        age: p.age, sex: p.sex === "m" ? "male" : p.sex === "f" ? "female" : "not given", height_cm: p.height,
        weight: p.weight ? `${p.weight} ${UNIT}` : null, bmi: bmi ? r1(bmi.v) : null,
        body_fat_pct: p.bodyFat, waist_cm: p.waist, vo2max: p.vo2, vo2max_rating: vo2 && vo2.cat ? vo2.cat : null,
        resting_hr: p.rhr, max_hr: p.maxHr, sleep_hours: p.sleep, lifting_years: p.years, training_days_per_week: p.days,
        injuries_or_limits: p.injuries || "none mentioned", event_or_target: p.event || null,
      },
      sport_profiles: bodySports().map((x) => ({ sport: sportOf(x.k).label, hours_per_week: x.h ?? null })),
      app_goal: goalInput(),
      training: {
        workouts_logged: st.total, first_workout: first ? isoDay(first.start) : null,
        workouts_last_4_weeks: st.n28, avg_session_minutes: st.minutes,
        avg_sets_per_week_by_group_last_4_weeks: Object.fromEntries(Object.entries(st.w28).map(([k, v]) => [k, r1(v / 4)])),
        sets_last_7_days_by_group: st.w7, days_since_trained_by_group: Object.fromEntries(GROUP_KEYS.map((k) => [k, st.since(k)])),
        push_to_pull_sets_4_weeks: `${st.push}:${st.pull}`, upper_to_lower_sets_4_weeks: `${st.upper}:${st.lower}`,
        load_last_7_days_vs_usual_week: st.acwr ? r1(st.acwr) : null, total_sets_per_week_last_12_weeks: weekly,
        key_lifts: st.lifts.map((l) => ({ exercise: l.name, best: l.weighted ? `${r1(l.v)} ${UNIT} est. 1RM${l.db ? " per dumbbell" : ""}` : `${Math.round(l.v)} reps`, x_bodyweight: l.x ? Math.round(l.x * 100) / 100 : null, level: l.level })),
      },
      training_load: loadInput(loadStats()),
      app_flags: bodyRisks(st).map((r) => r.title),
      equipment: libEquipment().map((q) => EQ_LABEL[q] || q),
    };
  }
  async function bodyReport() {
    if (!S.ai.hasKey) return toast("Add a Claude or OpenAI key in AI settings to get the AI report.", true);
    if (!bodyBasics()) { S.bodyEdit = true; render(); return toast("Add your age, sex, height and weight first; the report needs them.", true); }
    S.aiBusy = "body";
    render();
    const res = await aiCall("body_report", BODY_INSTRUCTIONS, bodyInput(), BODY_SCHEMA);
    S.aiBusy = null;
    if (res) {
      const str = (v, n = 400) => String(v || "").slice(0, n);
      const arr = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);
      const lv = (v, ok, d) => (ok.includes(v) ? v : d);
      S.body.report = {
        at: new Date().toISOString(), by: res._by || "", n: S.history.sessions.length,
        headline: str(res.headline, 140), overview: str(res.overview, 900),
        areas: arr(res.areas, 6).map((x) => ({ area: str(x.area, 60), status: lv(x.status, ["strong", "ok", "weak"], "ok"), note: str(x.note, 240) })),
        improvements: arr(res.improvements, 5).map((x) => ({ title: str(x.title, 90), detail: str(x.detail), priority: lv(x.priority, ["high", "medium", "low"], "medium") })),
        risks: arr(res.risks, 4).map((x) => ({ title: str(x.title, 90), detail: str(x.detail), level: lv(x.level, ["high", "medium", "low"], "medium") })),
        paths: arr(res.sport_paths, 8).map((x) => ({ sport: str(x.sport, 60), priority: str(x.priority), weekly: str(x.weekly), lifts: arr(x.key_exercises, 8).map((e) => str(e, 60)), avoid: str(x.avoid, 300) })),
        next4: str(res.next_4_weeks, 700),
        more: arr(res.more_data, 3).map((x) => ({ param: str(x.param, 50), why: str(x.why, 200) })),
      };
      saveBody();
    }
    render();
  }
  function buildForSport(k) {
    const sp = sportOf(k);
    if (!sp) return;
    buildNextNow(false, { groups: sp.groups.slice(0, 3), intensity: goalOf(sp.goal).intensity, why: `your ${sp.label.toLowerCase()}`,
      note: `Strength work for ${sp.label}: ${sp.focus}. Good choices: ${sp.lifts}.`.slice(0, 300) });
  }

  function bodyForm() {
    const p = bodyP();
    const field = (k, wide) => {
      const f = BF[k];
      const v = p[k] == null ? "" : p[k];
      return `<label class="bf${wide ? " wide" : ""}"><span>${f[0]} <small>${esc(f[1])}</small></span>
        <input data-bf="${k}" type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${esc(String(v))}" placeholder="${k === "vo2" ? "e.g. 48" : k === "rhr" ? "e.g. 55" : ""}"></label>`;
    };
    const m = bmiOf(p);
    const sp = bodySports();
    return `<div class="bform">
        ${field("age")}<div class="bf"><span>Sex <small>for fitness norms</small></span><div class="bseg" role="group" aria-label="Sex">
          <button data-a="body-sex" data-v="m" aria-pressed="${p.sex === "m"}">Male</button><button data-a="body-sex" data-v="f" aria-pressed="${p.sex === "f"}">Female</button></div></div>
        ${field("height")}${field("weight")}
        <p class="bf-note wide" id="bf-bmi">${m ? `BMI ${m.v.toFixed(1)}, ${m.cat.toLowerCase()}` : ""}</p>
        <h3 class="wide">For sharper reports <small>optional</small></h3>
        ${field("vo2")}${field("rhr")}${field("bodyFat")}${field("waist")}${field("maxHr")}${field("sleep")}${field("years")}${field("days")}
        <p class="bf-note wide">VO2 max and resting heart rate: Garmin Connect › Performance stats, or Apple Health › Heart.</p>
        ${sp.length ? `<h3 class="wide">Hours a week per sport</h3>${sp.map((x) => { const s = sportOf(x.k);
          return `<label class="bf"><span>${s.icon} ${esc(s.label)} <small>h</small></span><input data-bf="h:${x.k}" type="text" inputmode="decimal" value="${x.h == null ? "" : x.h}"></label>`; }).join("")}` : ""}
        <label class="bf wide"><span>Event or target <small>optional</small></span><input data-bf="event" type="text" maxlength="200" value="${esc(p.event || "")}" placeholder="e.g. Half marathon in May, under 1:45"></label>
        <label class="bf wide"><span>Injuries or limits <small>optional</small></span><input data-bf="injuries" type="text" maxlength="200" value="${esc(p.injuries || "")}" placeholder="e.g. Left knee: no deep lunges"></label>
      </div>
      <button class="hbtn bf-done" data-a="body-edit">Done</button>`;
  }
  // ------------------------------------------------ training load across sports: minutes × effort (session RPE, 1–10)
  const RPE_WORD = ["", "very easy", "easy", "moderate", "somewhat hard", "hard", "hard", "very hard", "very hard", "near max", "max"];
  const GYM_RPE = 6;   // a gym workout nobody rated counts as "hard"
  const LOAD_COLORS = ["#e8384f", "#3b82f6", "#22a559", "#f59e0b", "#a855f7", "#14b8a6", "#ec4899", "#94a3b8"];
  const actSport = (k) => (k === "gym" ? { key: "gym", icon: "🏋️", label: "Gym" } : sportOf(k) || { key: "other", icon: "➕", label: "Other" });
  const sumOf = (a) => a.reduce((x, y) => x + y, 0);
  function loadItems(days) {
    const since = Date.now() - days * 864e5, out = [];
    S.history.sessions.forEach((s) => {
      const t = Date.parse(s.start);
      if (t < since) return;
      const min = s.end ? Math.max(5, Math.min(240, minutesBetween(s.start, s.end))) : 45;
      out.push({ k: "gym", t, min, rpe: s.rpe || GYM_RPE, est: !s.rpe, id: s.id });
    });
    (S.body.acts || []).forEach((a) => { const t = Date.parse(a.d); if (t >= since) out.push({ k: a.k, t, min: a.min, rpe: a.rpe, id: a.id, act: true }); });
    return out.map((x) => ({ ...x, load: Math.round(x.min * x.rpe) })).sort((a, b) => b.t - a.t);
  }
  function loadStats() {
    const D = 864e5, today = new Date();
    today.setHours(0, 0, 0, 0);
    const items = loadItems(130);
    const daily = new Array(120).fill(0);   // [0] is 119 days ago, [119] is today
    items.forEach((x) => { const d = new Date(x.t); d.setHours(0, 0, 0, 0); const i = 119 - Math.round((today - d) / D); if (i >= 0 && i < 120) daily[i] += x.load; });
    let ctl = 0, atl = 0;   // fitness (42-day average) and fatigue (7-day average), as in the fitness–fatigue model
    daily.forEach((l) => { ctl += (l - ctl) / 42; atl += (l - atl) / 7; });
    const last7 = daily.slice(-7), acute = sumOf(last7), chronic = sumOf(daily.slice(-35, -7)) / 4;
    const mean = acute / 7, sd = Math.sqrt(last7.reduce((a, l) => a + (l - mean) ** 2, 0) / 7);
    const monotony = acute > 0 ? Math.min(9.9, sd > 0 ? mean / sd : 9.9) : null;   // Foster: mean ÷ spread of daily load
    const ws = weekStart(new Date());
    const weeks = Array.from({ length: 8 }, (_, i) => { const a = new Date(ws); a.setDate(a.getDate() - 7 * (7 - i)); const b = new Date(a); b.setDate(b.getDate() + 7); return { a, b, by: {}, total: 0 }; });
    items.forEach((x) => { const w = weeks.find((y) => x.t >= +y.a && x.t < +y.b); if (w) { w.by[x.k] = (w.by[x.k] || 0) + x.load; w.total += x.load; } });
    const zone = { easy: 0, mod: 0, hard: 0 };   // minutes by effort, sports other than the gym, last 4 weeks
    items.filter((x) => x.act && x.t >= Date.now() - 28 * D).forEach((x) => { zone[x.rpe <= 4 ? "easy" : x.rpe <= 6 ? "mod" : "hard"] += x.min; });
    const zMin = zone.easy + zone.mod + zone.hard;
    const formRel = ctl >= 15 ? (ctl - atl) / ctl : null;
    const formWord = formRel == null ? "Too early" : formRel > 0.1 ? "Fresh" : formRel > -0.1 ? "Steady" : formRel > -0.3 ? "Building" : "Very tired";
    return {
      items, acute, chronic, acwr: chronic >= 150 ? acute / chronic : null, monotony, strain: monotony == null ? null : acute * monotony,
      ctl, atl, formRel, formWord, weeks, zone, zMin, easyPct: zMin ? Math.round((100 * zone.easy) / zMin) : null,
      acts: (S.body.acts || []).length, unrated: items.filter((x) => x.k === "gym" && x.est).length,
    };
  }
  function loadRisks(L, add) {
    if (L.acwr && L.acwr > 1.5) add("med", "Training load jumped",
      `This week's load is ${Math.round(L.acwr * 100)}% of your usual week, counting all your sports. Big jumps are when strains happen; keep next week closer to ${fmtNum(Math.round(L.chronic * 1.2))}.`);
    else if (L.formRel != null && L.formRel < -0.3) add("med", "Fatigue well above fitness", "Your last week was much harder than your recent average. Plan a few easier days so it turns into fitness.");
    if (L.monotony != null && L.monotony > 2 && L.acute >= 1000) add("med", "Same load every day",
      `Monotony ${L.monotony.toFixed(1)} (above 2 is high). Weeks without clearly easy days are linked to illness and overtraining; alternate hard and easy days.`);
    if (L.zMin >= 150 && L.easyPct < 70) add("med", "Too few easy sessions",
      `Only ${L.easyPct}% of your sport minutes in 4 weeks were easy (effort 1–4). Endurance athletes usually keep about 80% easy and 20% hard; most of yours sit in the middle.`);
  }
  function loadInput(L) {
    return {
      how: "load = minutes × effort 1–10 (session RPE); gym workouts not rated count as 6",
      this_week: L.acute, usual_week: Math.round(L.chronic), last_week_vs_usual: L.acwr ? Math.round(L.acwr * 100) / 100 : null,
      monotony_7d: L.monotony == null ? null : Math.round(L.monotony * 10) / 10, fitness_42d: Math.round(L.ctl), fatigue_7d: Math.round(L.atl), form: L.formWord,
      weekly_load_by_sport_8_weeks: L.weeks.map((w) => Object.fromEntries(Object.entries(w.by).map(([k, v]) => [actSport(k).label, v]))),
      sport_minutes_last_4_weeks_by_effort: { easy_1_to_4: L.zone.easy, moderate_5_to_6: L.zone.mod, hard_7_to_10: L.zone.hard },
      unrated_gym_workouts: L.unrated,
    };
  }
  function rpeButtons(action, idp, cur) {
    return `<div class="rpe-btns" role="group" aria-label="Effort from 1 to 10">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
      `<button data-a="${action}" data-v="${idp}${n}" aria-pressed="${cur === n}" aria-label="${n}, ${RPE_WORD[n]}">${n}</button>`).join("")}</div>`;
  }
  function rpeRow(s) {   // in an open workout on History
    const min = s.end ? Math.max(5, Math.min(240, minutesBetween(s.start, s.end))) : 45;
    return `<div class="rpe"><span class="ins-k">How hard was it?</span>${rpeButtons("sess-rpe", `${esc(s.id)}:`, s.rpe)}
      <span class="muted small">${s.rpe ? `${s.rpe}/10, ${RPE_WORD[s.rpe]}. Load ${fmtNum(min * s.rpe)} (${min} min × ${s.rpe}).` : `Not rated yet, so it counts as ${GYM_RPE}. Rate it to compare with your other sports.`}</span></div>`;
  }
  function actForm() {
    const F = S.actForm, chosen = bodySports().map((x) => x.k);
    const keys = F.all || !chosen.length ? SPORTS.map((x) => x.key).concat("other") : chosen;
    const today = ymd(new Date());
    return `<section class="bcard actform"><h3>Add activity</h3>
      <div class="goal-chips wrap" role="group" aria-label="Sport">${keys.map((k) => { const s = actSport(k);
        return `<button class="goal-chip" data-a="af-sport" data-v="${k}" aria-pressed="${F.k === k}"><span>${s.icon}</span>${esc(s.label)}</button>`; }).join("")}
        ${F.all || !chosen.length ? "" : `<button class="goal-chip" data-a="af-all">Other…</button>`}</div>
      <div class="bform"><label class="bf"><span>Day</span><input id="af-day" type="date" max="${today}" value="${esc(F.day || today)}"></label>
        <label class="bf"><span>Minutes</span><input id="af-min" type="text" inputmode="numeric" value="${esc(F.min || "")}" placeholder="e.g. 45"></label></div>
      <p class="af-q"><b>How hard?</b> <span class="muted small">${F.rpe ? `${F.rpe}, ${RPE_WORD[F.rpe]}` : "1 very easy · 5 hard · 10 max"}</span></p>
      ${rpeButtons("af-rpe", "", F.rpe)}
      <div class="row af-btns"><button class="primary" data-a="af-save">Save</button><button class="link" data-a="af-cancel">Cancel</button></div>
    </section>`;
  }
  function afFlush() {
    if (!S.actForm) return;
    const m = $("#af-min"), d = $("#af-day");
    if (m) S.actForm.min = m.value;
    if (d) S.actForm.day = d.value;
  }
  function afSave() {
    afFlush();
    const F = S.actForm;
    if (!F.k) return toast("Pick a sport first.", true);
    const min = num(F.min);
    if (!min || min < 5 || min > 600) return toast("Minutes should be between 5 and 600.", true);
    if (!F.rpe) return toast("Tap how hard it was, from 1 to 10.", true);
    const today = ymd(new Date()), day = /^\d{4}-\d{2}-\d{2}$/.test(F.day || "") ? F.day : today;
    if (day > today) return toast("That day is in the future.", true);
    const [y, mo, dd] = day.split("-").map(Number);
    const d = day === today ? new Date() : new Date(y, mo - 1, dd, 12);
    if (Date.now() - d > 400 * 864e5) return toast("Pick a day in the last year.", true);
    S.body.acts = [{ id: "a" + Date.now().toString(36), k: F.k, d: d.toISOString(), min: Math.round(min), rpe: F.rpe }].concat(S.body.acts || []).slice(0, 1500);
    S.actForm = null;
    saveBody();
    toast(`${actSport(F.k).label} added: load ${fmtNum(Math.round(min) * F.rpe)}`);
    render();
  }
  function loadChart(L) {
    const keys = [...new Set(L.weeks.flatMap((w) => Object.keys(w.by)))].sort((a, b) => (a === "gym" ? -1 : b === "gym" ? 1 : a.localeCompare(b)));
    const col = (k) => LOAD_COLORS[keys.indexOf(k) % LOAD_COLORS.length];
    const W = 336, H = 130, padL = 30, padB = 18, bw = (W - padL) / 8, max = Math.max(500, ...L.weeks.map((w) => w.total));
    const yS = (v) => ((H - padB - 6) * v) / max;
    const bars = L.weeks.map((w, i) => {
      let y = H - padB;
      const x = padL + i * bw + bw * 0.18;
      return keys.map((k) => { const h = yS(w.by[k] || 0); if (!h) return ""; y -= h; return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" fill="${col(k)}"/>`; }).join("") +
        (i % 2 === 1 ? `<text class="ax" x="${(x + bw * 0.32).toFixed(1)}" y="${H - 4}" text-anchor="middle">${i === 7 ? "Now" : w.a.toLocaleDateString(undefined, { day: "numeric", month: "numeric" })}</text>` : "");
    }).join("");
    const grid = [0, Math.round(max / 2), Math.round(max)].map((t) => `<line class="gl" x1="${padL}" x2="${W}" y1="${(H - padB - yS(t)).toFixed(1)}" y2="${(H - padB - yS(t)).toFixed(1)}"/><text class="ax" x="${padL - 4}" y="${(H - padB - yS(t) + 3).toFixed(1)}" text-anchor="end">${t >= 1000 ? `${Math.round(t / 100) / 10}k` : t}</text>`).join("");
    return `<svg class="weeks" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weekly training load for 8 weeks, stacked by sport">${grid}${bars}</svg>
      <div class="legend">${keys.map((k) => `<span class="lg"><i class="dot" style="background:${col(k)}"></i>${esc(actSport(k).label)}</span>`).join("")}</div>`;
  }
  function loadSection(full) {
    const L = loadStats();
    const tile = (k, v, s, tone) => `<div class="btile"><span class="k">${k}</span><b class="v">${v}</b>${s ? `<span class="s ${tone || ""}">${s}</span>` : ""}</div>`;
    const pct = L.acwr ? Math.round(L.acwr * 100) : null;
    const wk = tile("This week", fmtNum(L.acute), pct == null ? "minutes × effort" : `${pct}% of a usual week`, pct == null ? "" : pct > 150 ? "warn" : pct < 60 ? "warn" : "good");
    const form = tile("Form", L.formWord, L.formRel == null ? "needs a few weeks of data" : full ? `fitness ${Math.round(L.ctl)} · fatigue ${Math.round(L.atl)}` : "", L.formWord === "Very tired" ? "bad" : L.formWord === "Fresh" || L.formWord === "Steady" ? "good" : "");
    const split = L.zMin ? tile("Easy : hard", `${L.easyPct} : ${100 - L.easyPct}`, "aim for 80 : 20", L.easyPct >= 75 ? "good" : "warn") : "";
    const mono = full && L.monotony != null ? tile("Monotony", L.monotony.toFixed(1), L.monotony > 2 ? "same every day" : "varied enough", L.monotony > 2 ? "warn" : "good") : "";
    const head = `<h2>Training load</h2>${full ? `<p class="muted small">Every session, gym or sport, scored as minutes × effort (1–10), so you can compare them. ${L.unrated ? `${plural(L.unrated, "gym workout")} not rated yet count as ${GYM_RPE}; rate them on History.` : ""}</p>` : ""}`;
    if (!L.items.length && !S.actForm) return head + `<p class="muted">Log workouts or add your runs and rides to see your load.</p><button class="chip" data-a="act-new">+ Add activity</button>`;
    const zbar = full && L.zMin ? `<h3>Easy and hard, last 4 weeks</h3><p class="muted small">${plural(L.zMin, "minute")} of sport, by effort: easy 1–4, moderate 5–6, hard 7–10.</p>
      <div class="zbar" role="img" aria-label="Easy ${L.easyPct}%"><i class="z1" style="width:${(100 * L.zone.easy) / L.zMin}%"></i><i class="z2" style="width:${(100 * L.zone.mod) / L.zMin}%"></i><i class="z3" style="width:${(100 * L.zone.hard) / L.zMin}%"></i><b style="left:80%"></b></div>
      <div class="zlab muted small"><span>Easy ${Math.round((100 * L.zone.easy) / L.zMin)}%</span><span>Moderate ${Math.round((100 * L.zone.mod) / L.zMin)}%</span><span>Hard ${Math.round((100 * L.zone.hard) / L.zMin)}%</span></div>` : "";
    const recent = full ? `<h3>Recent sessions</h3><div class="alist">${L.items.slice(0, 8).map((x) => { const s = actSport(x.k);
      return `<div class="arow"><span class="sp-i">${s.icon}</span><span class="a-m"><b>${esc(s.label)}</b><span class="muted small">${esc(new Date(x.t).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }))} · ${x.min} min · effort ${x.rpe}${x.est ? " (not rated)" : ""}</span></span>
        <b class="a-l">${fmtNum(x.load)}</b>${x.act ? `<button class="link danger${S.armed === "act" + x.id ? " armed" : ""}" data-a="act-del" data-v="${esc(x.id)}" aria-label="Delete">${S.armed === "act" + x.id ? "Delete?" : "✕"}</button>` : ""}</div>`; }).join("")}</div>` : "";
    return head + `<div class="btiles open">${wk}${form}${split}${mono}</div>` +
      (S.actForm ? actForm() : `<button class="chip add-act" data-a="act-new">+ Add activity</button>`) +
      (full && L.items.length ? `<h3>Load per week</h3>${loadChart(L)}` : "") + zbar + recent;
  }

  function renderBody() {
    const p = bodyP(), st = bodyStats(), R = S.body.report;
    const busy = S.aiBusy === "body";
    if (S.bodyEdit == null && !bodyBasics()) S.bodyEdit = true;   // an empty profile opens the form, and it stays open until Done
    const editing = S.bodyEdit === true, full = S.body && S.depth.body === "full";
    const head = `<header class="bar"><h1 class="title">Body</h1><button class="hbtn${busy ? " busy" : ""}" data-a="body-ai" ${busy ? "disabled" : ""}>${busy ? "Thinking…" : R ? "✨ New report" : "✨ AI report"}</button></header>`;
    const bmi = bmiOf(p), vo2 = vo2Of(p), acc = bodyAccuracy(st);
    const tile = (k, v, s, tone) => `<div class="btile"><span class="k">${k}</span><b class="v">${v}</b>${s ? `<span class="s ${tone || ""}">${s}</span>` : ""}</div>`;
    const sumLine = [p.age ? `${p.age} y` : "", p.sex === "m" ? "Male" : p.sex === "f" ? "Female" : "", p.height ? `${p.height} cm` : "", p.weight ? `${fmtNum(p.weight)} ${UNIT}` : ""].filter(Boolean).join(" · ");
    const profile = editing
      ? `<section class="bcard"><h2>About you</h2><p class="muted small">Used for BMI, strength per kilo, fitness norms and the AI report. Stays on this iPhone, except that injuries or limits also go to your AI provider when you build a workout.</p>${bodyForm()}</section>`
      : `<section class="bcard"><div class="bsum"><div><span class="ins-k">About you</span><b>${esc(sumLine || "Not filled in")}</b></div><button class="chip" data-a="body-edit">Edit</button></div>
          <div class="btiles">
            ${tile("BMI", bmi ? bmi.v.toFixed(1) : "–", bmi ? bmi.cat : "Add height and weight", bmi ? bmi.tone : "")}
            ${tile("VO2 max", vo2 ? fmtNum(vo2.v) : "–", vo2 ? vo2.cat || "Add age and sex to rate it" : "Add it for cardio advice", vo2 ? vo2.tone : "")}
            ${full && p.rhr ? tile("Resting HR", `${p.rhr}`, p.rhr < 60 ? "Athletic" : p.rhr < 80 ? "Normal" : "High", p.rhr < 80 ? "good" : "warn") : ""}
            ${full && p.bodyFat ? tile("Body fat", `${fmtNum(p.bodyFat)}%`, "") : ""}
          </div>
          ${!full ? `<button class="acc-line" data-a="body-edit">Report accuracy <b>${acc.pct}%</b>${acc.missing.length ? ` · add ${esc(acc.missing[0].label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()))}` : ""}</button>` : `<div class="acc"><div class="acc-h"><span>Report accuracy</span><b>${acc.pct}%</b></div><div class="acc-bar"><i style="width:${acc.pct}%"></i></div>
          ${acc.missing.length ? `<button class="acc-more" data-a="body-edit"><b>Add ${acc.missing.slice(0, 2).map((x) => x.label.replace(/^./, (c) => c.toLowerCase())).join(" and ")}</b> · ${esc(acc.missing[0].why)}</button>` : ""}</div>`}
        </section>`;
    const chosen = new Set(bodySports().map((x) => x.k));
    const sportsSec = `<h2>Your sports</h2><p class="muted small">Pick what you train for. Each one gets its own path below.</p>
      <div class="goal-chips wrap" role="group" aria-label="Sports">${SPORTS.map((x) => `<button class="goal-chip" data-a="body-sport" data-v="${x.key}" aria-pressed="${chosen.has(x.key)}"><span>${x.icon}</span>${esc(x.label)}</button>`).join("")}</div>`;
    const aiPath = (label) => R && R.paths.find((x) => x.sport.toLowerCase() === label.toLowerCase());
    const paths = bodySports().map((x) => {
      const s = sportOf(x.k), a = aiPath(s.label);
      if (!full) return `<section class="spath short"><div class="sp-h"><span class="sp-i">${s.icon}</span><b>${esc(s.label)}</b>${x.h ? `<span class="muted small">${fmtNum(x.h)} h a week</span>` : ""}${a ? '<span class="sh-ai">✨ AI</span>' : ""}</div>
        <p>${esc(a ? a.priority : s.focus.replace(/^./, (c) => c.toUpperCase()) + ".")}</p>
        <button class="chip" data-a="body-build" data-v="${x.k}">Build a ${esc(s.label.toLowerCase())} workout</button></section>`;
      return `<section class="spath"><div class="sp-h"><span class="sp-i">${s.icon}</span><b>${esc(s.label)}</b>${x.h ? `<span class="muted small">${fmtNum(x.h)} h a week</span>` : ""}${a ? '<span class="sh-ai">✨ AI</span>' : ""}</div>
        ${a ? `<p><b>Focus.</b> ${esc(a.priority)}</p><p><b>Your week.</b> ${esc(a.weekly)}</p>${a.lifts.length ? `<p><b>Key exercises.</b> ${esc(a.lifts.join(", "))}</p>` : ""}${a.avoid ? `<p><b>Watch out.</b> ${esc(a.avoid)}</p>` : ""}`
            : `<p><b>Focus.</b> ${esc(s.focus.replace(/^./, (c) => c.toUpperCase()))}.</p><p><b>Key exercises.</b> ${esc(s.lifts.replace(/^./, (c) => c.toUpperCase()))}.</p><p><b>Watch out.</b> ${esc(s.watch)}</p>`}
        <button class="chip" data-a="body-build" data-v="${x.k}">Build a ${esc(s.label.toLowerCase())} workout</button></section>`;
    }).join("");
    const risks = bodyRisks(st).map((r) => ({ lvl: r.lvl, title: r.title, text: r.text, ai: false }))
      .concat(R ? R.risks.map((r) => ({ lvl: r.level === "medium" ? "med" : r.level, title: r.title, text: r.detail, ai: true })) : []);
    const shownRisks = full ? risks : risks.slice(0, 3);
    const riskSec = `<h2>Risks</h2>${risks.length
      ? `<div class="brisks${full ? "" : " short"}">${shownRisks.map((r) => `<div class="brisk ${r.lvl}"><i aria-label="${r.lvl === "high" ? "High" : r.lvl === "med" ? "Medium" : "Low"} risk"></i><div><b>${esc(r.title)}</b>${r.ai ? ' <span class="sh-ai">✨ AI</span>' : ""}${full ? `<p class="muted small">${esc(r.text)}</p>` : ""}</div></div>`).join("")}</div>${!full && risks.length > 3 ? moreLink("body", `${risks.length - 3} more, with details`) : ""}`
      : `<p class="muted">No red flags in your profile or training right now.</p>`}`;
    const stale = R && (R.n !== S.history.sessions.length || (S.body.pAt && S.body.pAt > R.at));
    const reportShort = R && `<section class="bcard brep"><div class="sp-h"><span class="sh-ai">✨ AI</span><span class="muted small">${new Date(R.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span></div>
          <h2>${esc(R.headline)}</h2>
          ${stale ? `<p class="bstale">Out of date. <button class="link" data-a="body-ai">Update it</button></p>` : ""}
          ${R.areas.length ? `<div class="bchips">${R.areas.map((x) => `<span class="bst ${x.status}">${esc(x.area)}</span>`).join("")}</div>` : ""}
          ${R.improvements.length ? `<h3>Improve first</h3><ol class="bimps">${R.improvements.slice(0, 3).map((x) => `<li><b>${esc(x.title)}</b></li>`).join("")}</ol>` : ""}
          ${moreLink("body", "Full report")}</section>`;
    const reportSec = R && !full ? reportShort : R
      ? `<section class="bcard brep"><div class="sp-h"><span class="sh-ai">✨ AI</span><span class="muted small">${new Date(R.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}${R.by ? ` · ${esc(R.by)}` : ""}</span></div>
          <h2>${esc(R.headline)}</h2><p>${esc(R.overview)}</p>
          ${stale ? `<p class="bstale">New workouts or profile changes since this report. <button class="link" data-a="body-ai">Update it</button></p>` : ""}
          ${R.areas.length ? `<div class="bareas">${R.areas.map((x) => `<div class="barea"><span class="bst ${x.status}">${x.status === "strong" ? "Strong" : x.status === "weak" ? "Needs work" : "OK"}</span><div><b>${esc(x.area)}</b><p class="muted small">${esc(x.note)}</p></div></div>`).join("")}</div>` : ""}
          ${R.improvements.length ? `<h3>Improve</h3><ol class="bimps">${R.improvements.map((x) => `<li><b>${esc(x.title)}</b>${x.priority === "high" ? ' <span class="bpri">Top priority</span>' : ""}<p class="muted small">${esc(x.detail)}</p></li>`).join("")}</ol>` : ""}
          ${R.next4 ? `<h3>Next 4 weeks</h3><p>${esc(R.next4)}</p>` : ""}
          ${R.more.length ? `<h3>To make it sharper</h3><ul class="bmore">${R.more.map((x) => `<li><b>${esc(x.param)}</b>: ${esc(x.why)}</li>`).join("")}</ul>` : ""}
        </section>`
      : `<section class="keybox"><p class="small"><b>AI physique report.</b> An overview of your strength, balance and conditioning, what to improve first, risks and a path for each sport, from your profile and ${plural(st.total, "logged workout")}. Your full profile goes to the AI provider only when you tap.</p>
          <div class="keyrow"><button class="chip" data-a="body-ai" ${busy ? "disabled" : ""}>${busy ? "Thinking…" : "✨ Get my report"}</button></div></section>`;
    const r1 = (v) => (Math.round(v * 10) / 10).toLocaleString();
    const ratio = (a, b) => (b ? `${r1(a / b)} : 1` : a ? "all one side" : "–");
    const pp = st.pull ? st.push / st.pull : null, ul = st.lower ? st.upper / st.lower : null;
    const liftChips = st.lifts.filter((l) => l.x).map((l) => `<span class="bchip"><b>${esc(l.L.label)}</b> ${l.x.toFixed(2)}×${l.level ? ` · ${l.level}` : ""}</span>`).join("");
    const trainShort = st.total ? `<h2>Your training</h2>
      <div class="btiles open">
        ${tile("Workouts a week", r1(st.perWeek), "")}
        ${tile("Push : pull", ratio(st.push, st.pull), pp == null ? "" : pp > 1.6 ? "Pull more" : pp < 0.6 ? "Push more" : "Balanced", pp == null ? "" : pp > 1.6 || pp < 0.6 ? "warn" : "good")}
      </div>
      ${liftChips ? `<h3>Strength × bodyweight</h3><div class="bchips">${liftChips}</div>` : ""}
      ${moreLink("body", "All numbers and lifts")}` : "";
    const train = !full ? trainShort : st.total ? `<h2>Your training</h2>
      <div class="btiles open">
        ${tile("Workouts a week", r1(st.perWeek), "last 4 weeks")}
        ${tile("Sets a week", Math.round(st.setsWeek), st.minutes ? `about ${st.minutes} min a workout` : "")}
        ${tile("Push : pull", ratio(st.push, st.pull), pp == null ? "" : pp > 1.6 ? "Pull more" : pp < 0.6 ? "Push more" : "Balanced", pp == null ? "" : pp > 1.6 || pp < 0.6 ? "warn" : "good")}
        ${tile("Upper : lower", ratio(st.upper, st.lower), ul == null ? "" : ul > 3 ? "Legs behind" : ul < 0.7 ? "Upper behind" : "Balanced", ul == null ? "" : ul > 3 || ul < 0.7 ? "warn" : "good")}
      </div>
      ${st.lifts.length ? `<h3>Strength for your size</h3><p class="muted small">Best estimated one-rep max in the last 4 months${p.weight ? ", and how many times your bodyweight" : ". Add your weight to see it per kilo"}.</p>
        <div class="lifts">${st.lifts.map((l) => `<button class="lift" data-a="open" data-v="${esc(l.id)}"><span><b>${esc(l.L.label)}</b><span class="muted small">${esc(l.name)}${l.db ? ", per dumbbell" : ""}</span></span>
          <span class="blx">${l.weighted ? `<b>${fmtNum(Math.round(l.v))} ${UNIT}</b>${l.x ? `<span class="muted small">${l.x.toFixed(2)}× bodyweight</span>` : ""}` : `<b>${Math.round(l.v)} reps</b>`}${l.level ? `<span class="blvl">${l.level}</span>` : ""}</span></button>`).join("")}</div>` : ""}`
      : `<h2>Your training</h2><p class="muted">Log a few workouts and your balance, load and strength per kilo show up here.</p>`;
    const showPicker = full || editing || !chosen.size;
    return head + depthSwitch("body") + profile + (editing ? sportsSec : "") + reportSec + (showPicker && !editing ? sportsSec : chosen.size ? "<h2>Your sports</h2>" : "") + paths + loadSection(full) + riskSec + train +
      (full ? `<p class="muted small bfoot">Not medical advice. Ratings use common fitness norms and are approximate. Your profile stays in the Go2FGym folder on this iPhone and goes to your AI provider only when you ask for a report; injuries or limits also go when you build an AI workout.</p>`
        : `<p class="muted small bfoot">Not medical advice. Your profile stays on this iPhone unless you use the AI coach.</p>`);
  }

  const depthSwitch = (t) => `<div class="seg seg2 depth" role="group" aria-label="How much to show">${["short", "full"].map((d) =>
    `<button data-a="depth" data-v="${t}:${d}" aria-pressed="${S.depth[t] === d}">${d === "short" ? "Short" : "Full"}</button>`).join("")}</div>`;
  const moreLink = (t, text) => `<button class="link more-link" data-a="depth" data-v="${t}:full">${esc(text)} ›</button>`;
  function renderProgress() {
    const asc = [...S.history.sessions].sort((a, b) => a.start.localeCompare(b.start));
    const head = `<header class="bar"><h1 class="title">Progress</h1>${asc.length ? nextButton() : ""}</header>`;
    if (!asc.length) return head + nextCard(false) + `<div class="empty"><p>Log a few workouts and your trends show up here: weekly volume by muscle group, balance, and your best lifts.</p></div>`;
    // weekly sets stacked by muscle group, last 12 weeks
    const thisWeek = weekStart(new Date());
    const weeks = Array.from({ length: 12 }, (_, i) => {
      const start = new Date(thisWeek);
      start.setDate(start.getDate() - 7 * (11 - i));
      return { start, sets: Object.fromEntries(GROUPS.map((g) => [g.key, 0])), total: 0, n: 0 };
    });
    asc.forEach((s) => {
      const w = weeks.find((x) => { const end = new Date(x.start); end.setDate(end.getDate() + 7); return new Date(s.start) >= x.start && new Date(s.start) < end; });
      if (!w) return;
      w.n++;
      s.entries.forEach((en) => { const g = groupOf(en.id); if (g) { w.sets[g.key] += en.sets.length; w.total += en.sets.length; } });
    });
    const W = 336, H = 150, padL = 22, padB = 18, bw = (W - padL) / 12;
    const max = Math.max(10, ...weeks.map((w) => w.total));
    const yS = (v) => ((H - padB - 6) * v) / max;
    const ticks = [0, Math.round(max / 2), max];
    const bars = weeks.map((w, i) => {
      let y = H - padB;
      const x = padL + i * bw + bw * 0.16;
      const segs = GROUPS.map((g) => {
        const h = yS(w.sets[g.key]);
        if (!h) return "";
        y -= h;
        return `<rect class="f-${g.plate}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${h.toFixed(1)}"><title>${g.label}: ${w.sets[g.key]} sets</title></rect>`;
      }).join("");
      const label = i % 3 === 0 || i === 11 ? `<text class="ax" x="${(x + bw * 0.34).toFixed(1)}" y="${H - 4}" text-anchor="middle">${i === 11 ? "Now" : w.start.toLocaleDateString(undefined, { day: "numeric", month: "numeric" })}</text>` : "";
      return segs + label;
    }).join("");
    const grid = ticks.map((t) => `<line class="gl" x1="${padL}" x2="${W}" y1="${(H - padB - yS(t)).toFixed(1)}" y2="${(H - padB - yS(t)).toFixed(1)}"/><text class="ax" x="${padL - 4}" y="${(H - padB - yS(t) + 3).toFixed(1)}" text-anchor="end">${t}</text>`).join("");
    // streak of weeks with at least one workout
    let streak = 0;
    for (let i = 11; i >= 0; i--) { if (weeks[i].n) streak++; else if (i === 11) continue; else break; }
    // balance, last 4 weeks
    const stats = groupStats(28);
    const maxSets = Math.max(1, ...stats.map((x) => x.sets_last_28_days));
    const balance = stats.map((x) => {
      const g = GROUPS.find((y) => y.key === x.group);
      const d = x.days_since_trained;
      return `<div class="bal"><span class="bal-name"><i class="dot pl-${g.plate}"></i>${g.label}</span>
        <span class="bal-bar"><i class="pl-${g.plate}" style="width:${Math.round((x.sets_last_28_days / maxSets) * 100)}%"></i></span>
        <span class="bal-n">${x.sets_last_28_days}</span>
        <span class="bal-d muted small">${d == null ? "not yet" : d === 0 ? "today" : d === 1 ? "1 day" : `${d} days`}</span></div>`;
    }).join("");
    // best lifts
    const lifts = {};
    asc.forEach((s) => s.entries.forEach((en) => {
      if (!en.sets.length) return;
      const best = Math.max(...en.sets.map(e1rm));
      (lifts[en.id] = lifts[en.id] || { id: en.id, name: en.name, pts: [], weighted: false }).pts.push({ d: s.start, v: best });
      if (en.sets.some((x) => x.w)) lifts[en.id].weighted = true;
    }));
    const top = Object.values(lifts).filter((l) => l.pts.length >= 2).sort((a, b) => b.pts.length - a.pts.length || a.name.localeCompare(b.name)).slice(0, 6);
    const spark = (pts) => {
      const vs = pts.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1;
      const xy = pts.map((p, i) => `${(2 + (i * 86) / (pts.length - 1)).toFixed(1)},${(26 - ((p.v - lo) * 22) / sp).toFixed(1)}`).join(" ");
      return `<svg class="mini" viewBox="0 0 90 30" aria-hidden="true"><polyline points="${xy}"/></svg>`;
    };
    const liftRows = top.map((l) => {
      const a = l.pts[0].v, b = l.pts[l.pts.length - 1].v, diff = b - a;
      const now = l.weighted ? `${fmtNum(Math.round(b * 10) / 10)} ${UNIT} est. max` : `${Math.round(b)} reps best set`;
      const delta = Math.abs(diff) < 0.05 ? "no change yet" : `${diff > 0 ? "+" : "−"}${l.weighted ? `${fmtNum(Math.round(Math.abs(diff) * 10) / 10)} ${UNIT}` : `${Math.round(Math.abs(diff))} reps`} since ${new Date(l.pts[0].d).toLocaleDateString(undefined, { day: "numeric", month: "short" })}`;
      return `<button class="lift" data-a="open" data-v="${esc(l.id)}"><span><b>${esc(l.name)}</b><span class="muted small">${now}, <span class="${diff > 0.05 ? "up" : diff < -0.05 ? "down" : ""}">${delta}</span></span></span>${spark(l.pts)}</button>`;
    });
    const month = asc.filter((s) => { const d = new Date(s.start), n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); });
    const mv = volume(month.flatMap((s) => s.entries));
    const due = [...stats].sort((a, b) => (b.days_since_trained ?? 99) - (a.days_since_trained ?? 99))[0];
    const dueG = GROUPS.find((g) => g.key === due.group);
    const full = S.depth.progress === "full";
    if (!full) return head + depthSwitch("progress") + `<p class="lead">This month: ${plural(month.length, "workout")}, ${plural(mv.n, "set")}${mv.v ? `, ${fmtNum(mv.v)} ${UNIT} lifted` : ""}.
        ${streak >= 2 ? `<b>${streak} weeks in a row.</b>` : ""}</p>` + nextMini() + `
      <h2>Sets per week</h2>
      <svg class="weeks" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sets per week for the last 12 weeks, stacked by muscle group">${grid}${bars}</svg>
      <div class="legend">${GROUPS.map((g) => `<span class="lg"><i class="dot pl-${g.plate}"></i>${g.label}</span>`).join("")}</div>
      ${top.length ? `<h2>Your lifts</h2><div class="lifts">${liftRows.slice(0, 3).join("")}</div>` : ""}
      ${moreLink("progress", "Balance, all lifts and goal details")}`;
    return head + depthSwitch("progress") + nextCard(false) + `<p class="lead">This month: ${plural(month.length, "workout")}, ${plural(mv.n, "set")}${mv.v ? `, ${fmtNum(mv.v)} ${UNIT} lifted` : ""}.
        ${streak ? `${streak >= 2 ? `<b>${streak} weeks in a row</b> with at least one workout.` : "Trained this week."}` : ""}</p>
      <h2>Sets per week</h2>
      <svg class="weeks" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sets per week for the last 12 weeks, stacked by muscle group">${grid}${bars}</svg>
      <div class="legend">${GROUPS.map((g) => `<span class="lg"><i class="dot pl-${g.plate}"></i>${g.label}</span>`).join("")}</div>
      <h2>Muscle balance, last 4 weeks</h2>
      <p class="muted small">Working sets per muscle group, and days since you last trained it. Most due: <b>${dueG.label}</b>.</p>
      <div class="balance">${balance}</div>
      ${top.length ? `<h2>Your lifts</h2><p class="muted small">Best set per workout as an estimated one-rep max (reps for bodyweight moves). Tap one for details.</p><div class="lifts">${liftRows.join("")}</div>` : ""}`;
  }

  // ------------------------------------------------ next workout + last-workout pill
  function nextSuggestion() {
    // The goal picks the muscle groups; the AI coach's idea from the last review rides along when it agrees.
    const ins = muscleInsights();
    const latest = sessionsDesc()[0];
    const ai = latest && latest.ai && latest.ai.next;
    const idea = ai && ai.groups && ai.groups.some((k) => ins.next.includes(k)) ? ai.idea || "" : "";
    return { groups: ins.next, intensity: ins.goal.intensity, why: `your ${ins.goal.label.toLowerCase()} goal`, idea };
  }
  function usualMinutes() {
    const ds = sessionsDesc().slice(0, 6).filter((s) => s.end).map((s) => minutesBetween(s.start, s.end)).sort((a, b) => a - b);
    if (!ds.length) return S.builder.minutes;
    const med = ds[Math.floor(ds.length / 2)];
    return [20, 30, 45, 60].reduce((best, m) => (Math.abs(m - med) < Math.abs(best - med) ? m : best), 45);
  }
  function buildNextNow(fromGoal, custom) {
    const n = custom || (fromGoal ? { groups: muscleInsights().next, intensity: goalOf(S.goal).intensity, why: `your ${goalOf(S.goal).label.toLowerCase()} goal`, idea: "" } : nextSuggestion());
    const eqs = libEquipment();
    S.builder = {
      groups: n.groups.filter((k) => GROUP_KEYS.includes(k)),
      equipment: S.builder.equipment.filter((q) => eqs.includes(q)).length ? S.builder.equipment.filter((q) => eqs.includes(q)) : eqs,
      minutes: usualMinutes(), intensity: n.intensity || "moderate",
      note: custom ? custom.note : n.idea ? `My coach suggested: ${n.idea}`.slice(0, 300) : "",
      why: n.why,
    };
    S.tab = "train";
    S.detailId = null;
    if (!S.ai.hasKey) {
      S.trainView = "ai";
      render();
      return toast("Add a Claude or OpenAI key in AI settings to build workouts instantly.", true);
    }
    S.plan = null;
    S.trainView = "plan";
    buildPlan();
  }
  function nextButton() {
    const n = nextSuggestion();
    const labels = n.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ");
    return `<button class="hbtn" data-a="build-next-h" aria-label="Build next workout: ${esc(labels)}, based on ${esc(n.why)}">✨ Build next</button>`;
  }
  function relDay(iso) {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    const d = Math.round((b - a) / 864e5);
    if (d === 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d < 7) return a.toLocaleDateString(undefined, { weekday: "short" });
    return a.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }
  function updateLast() {
    const el = $("#last");
    const s = S.consent ? sessionsDesc()[0] : null;
    if (!s) { el.hidden = true; return; }
    const gs = sessionGroups(s);
    const mins = s.end ? minutesBetween(s.start, s.end) : null;
    el.innerHTML = `<span class="last-1"><span class="last-k">Last</span>${esc(relDay(s.start))}${mins ? `, ${mins} min` : ""}</span>
      <span class="last-2"><span class="dots">${dotsFor(gs)}</span>${gs.length ? `${plural(gs.length, "group")}: ${esc(gs.map((g) => g.label).join(", "))}` : plural(s.entries.length, "exercise")}</span>`;
    el.setAttribute("aria-label", `Last workout ${relDay(s.start)}: ${gs.map((g) => g.label).join(", ")}${mins ? `, ${mins} minutes` : ""}. Opens it in History.`);
    el.dataset.v = s.start;
    el.hidden = false;
  }
  function layoutBand() {
    // Scriptable draws its Close/share bar over the top of the page, under the status bar.
    // When that bar is there (tall inset), the pill sits in the middle of its row, between
    // Close and share. Otherwise a slim row is added below the status bar for it.
    const probe = $("#sat");
    const inset = probe ? probe.offsetHeight : 0;
    const root = document.documentElement.style;
    if (inset >= 80) {
      root.setProperty("--band", `${inset}px`);
      root.setProperty("--pill-top", `${inset - 22 - 17}px`);
      root.setProperty("--pill-max", "min(calc(62 * var(--pvw)), calc(calc(100 * var(--pvw)) - 150px))");
    } else {
      root.setProperty("--band", `${inset + 44}px`);
      root.setProperty("--pill-top", `${inset + 5}px`);
      root.setProperty("--pill-max", "calc(calc(100 * var(--pvw)) - 24px)");
    }
  }

  // ------------------------------------------------ update sheet
  function showUpdateSheet() {
    const u = S.update;
    if (!u || !S.consent || $("#upd")) return;
    const ov = document.createElement("div");
    ov.id = "upd";
    const cards = (u.highlights || []).slice(0, 3).map((h) => `<div class="updi"><span class="updic">${esc(h.icon || "✨")}</span>
      <div><b>${esc(h.title)}</b><span>${esc(h.text || "")}</span></div></div>`).join("");
    const more = u.skipped > 1 ? ` (and ${u.skipped - 1} more update${u.skipped > 2 ? "s" : ""})` : "";
    ov.innerHTML = `<div class="updp" role="dialog" aria-modal="true" aria-label="Update available">
      <div class="updtag">New version ${esc(u.latest)}</div>
      <h2 class="updt">${esc(u.title || "An update is ready")}</h2>
      <div class="upds">You have ${esc(u.current)}${esc(more)}. Here’s what you get:</div>
      <div class="updl">${cards}</div>
      <div class="updmsg" aria-live="polite"></div>
      <button class="updgo" data-a="upd-now">Update now</button>
      <button class="updlater" data-a="upd-later">Later, remind me in 2 days</button></div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", (e) => { if (e.target === ov) updLater(); }); // outside = Later
  }
  function updLater() {
    const ov = $("#upd");
    if (!ov) return;
    ov.remove();
    S.update = null;
    send("update-later", {});
  }
  function updNow(btn) {
    const ov = $("#upd");
    const msg = ov.querySelector(".updmsg");
    const later = ov.querySelector(".updlater");
    btn.disabled = true;
    btn.textContent = "Updating…";
    later.hidden = true;
    msg.textContent = "";
    send("update-now", {});
  }

  // ------------------------------------------------ Strava post
  const STRAVA_MODES = [
    { key: "serious", label: "Serious" },
    { key: "funny", label: "Funny" },
    { key: "neutral", label: "Neutral" },
  ];
  const STRAVA_TONE = {
    serious: "Tone: serious and focused, like an athlete's training log. Lead with the main lifts and any progress. Calm and confident, no jokes.",
    funny: "Tone: funny and self-ironic, like a teammate teasing with affection: home-gym life, the bench as a loyal friend, early alarms if early_start is true, and the app name Go2FGym, short for 'go to the f***ing gym' (always write it as Go2FGym). Build one clever joke on a real detail and still mention the key work.",
    neutral: "Tone: neutral and informative. A plain summary of the focus, duration, main lifts and any progress.",
  };
  const STRAVA_SCHEMA = {
    type: "object", additionalProperties: false, required: ["title", "description"],
    properties: { title: { type: "string" }, description: { type: "string" } },
  };
  function liftLine(en) {
    const same = en.sets.every((x) => x.w === en.sets[0].w && x.r === en.sets[0].r);
    if (same) return `${en.name}: ${en.sets.length}×${en.sets[0].r}${en.sets[0].w ? ` @ ${fmtNum(en.sets[0].w)} ${UNIT}` : ""}`;
    return `${en.name}: ${en.sets.map((x) => (x.w ? `${fmtNum(x.w)}×${x.r}` : `${x.r}`)).join(", ")}${en.sets.some((x) => x.w) ? ` ${UNIT}` : ""}`;
  }
  function personalBests(s) {
    return s.entries.filter((en) => en.sets.length).map((en) => {
      const prior = S.history.sessions.filter((x) => x.start < s.start).flatMap((x) => x.entries.filter((e) => e.id === en.id)).flatMap((e) => e.sets);
      if (!prior.length) return null;
      const now = Math.max(...en.sets.map(e1rm)), before = Math.max(...prior.map(e1rm));
      return now > before + 0.05 ? en.name : null;
    }).filter(Boolean);
  }
  // ------------------------------------------------ photo card: the user's photo decorated with the session's stats
  const PC = { sid: null, img: null, mode: "photo", layout: "bold", theme: "night", fmt: "45", jokes: [], ji: 0, cap: "",
    facts: null, fi: 0, factOn: true, factLine: "", factState: "idle", lines: {}, qr: true, skyState: "" };
  const FACTS = {};   // date (MM/DD) -> sports facts from Wikipedia, fetched once per run
  // QR code to the Go2FGym site, made once with a QR encoder (version 3, level M): 29 rows of 29 modules, as hex.
  // No QR library ships in the app; if the link ever changes, generate new rows (see docs/RELEASING.md).
  const QR_SITE = { url: "https://gadominas.github.io/Go2FGym/", n: 29, rows: "1fc6d27f,10577e41,1747e15d,174cc45d,175b765d,1043b241,1fd5557f,0005fb00,154a7c12,132051c9,03d288a7,1c832a12,0f6b2bcb,01ba91c9,19f6441b,0429dd0a,01fa59cb,071571cd,177499b3,08991dea,146d1ff0,0012b317,1fca5b5b,1041cf1a,175441f3,174d4937,17528939,1040dd92,1fdebbf3" };
  // ------------------------------------------------ sky theme: the real sky over the workout (time of day, sun or moon, weather)
  const moonAge = (ms) => ((((ms - 947182440000) / 864e5) % 29.530588853) + 29.530588853) % 29.530588853;   // days since new moon
  function skyInfo(sky) {
    const c = sky.code, e = sky.sunElev, cloud = sky.cloud || 0;
    const kind = c >= 95 ? "storm" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? "rain"
      : c === 45 || c === 48 ? "fog" : c === 3 ? "cloudy" : c === 1 || c === 2 ? "partly" : "clear";
    const label = { storm: "thunderstorm", snow: c === 71 || c === 85 ? "light snow" : c === 75 || c === 86 ? "heavy snow" : "snow", rain: c <= 57 ? "drizzle" : c === 65 || c === 82 ? "heavy rain" : "rain",
      fog: "fog", cloudy: "overcast", partly: c === 1 ? "mostly clear" : "partly cloudy", clear: "clear sky" }[kind];
    const am = sky.at < (sky.sunrise + sky.sunset) / 2;
    const when = e > 6 ? "daylight" : e > -1 ? (am ? "sunrise" : "sunset") : e > -12 ? (am ? "before sunrise" : "after sunset") : "night";
    const ph = moonAge(sky.at) / 29.530588853, lit = Math.round(((1 - Math.cos(2 * Math.PI * ph)) / 2) * 100);
    const night = e < -6;
    const icon = kind === "snow" ? "❄️" : kind === "rain" ? "🌧" : kind === "storm" ? "⛈" : kind === "fog" ? "🌫" : night ? "🌙" : e < 6 ? (am ? "🌅" : "🌇") : kind === "cloudy" ? "☁️" : kind === "partly" ? "⛅" : "☀️";
    const d = new Date(sky.at), m = d.getMonth();
    const winter = sky.north === false ? m >= 5 && m <= 7 : m === 11 || m <= 1;
    return { kind, label, e, cloud, ph, lit, night, icon, when, winter, frost: sky.temp <= 0 };
  }
  function skyText(sky) {
    const i = skyInfo(sky), t = Math.round(sky.temp);
    return `${sky.place ? sky.place + " · " : ""}${t > 0 ? "+" : t < 0 ? "−" : ""}${Math.abs(t)} °C · ${i.label} · ${i.when}${i.night || i.e < -4 ? ` · moon ${i.lit}% lit` : ""} ${i.icon}`;
  }
  function drawSky(c, W, H, sky) {
    const i = skyInfo(sky), e = i.e;
    const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, k) => Math.round(v + (y[k] - v) * t)).join(",")})`; };
    const toHex = (rgb) => "#" + rgb.match(/\d+/g).map((v) => (+v).toString(16).padStart(2, "0")).join("");
    const A = [[-18, "#050816", "#141a38"], [-9, "#141a44", "#3b2a5a"], [-3, "#27306a", "#e07a5f"], [2, "#3e64a8", "#ffb26b"], [10, "#2f78cf", "#8cc8f2"], [40, "#1f6fd1", "#a7d8ff"]];
    let k = 0; while (k < A.length - 2 && e > A[k + 1][0]) k++;
    const t = Math.max(0, Math.min(1, (e - A[k][0]) / (A[k + 1][0] - A[k][0])));
    let top = toHex(mix(A[k][1], A[k + 1][1], t)), bot = toHex(mix(A[k][2], A[k + 1][2], t));
    const grey = ["cloudy", "rain", "snow", "storm", "fog"].includes(i.kind) ? 0.7 * Math.max(0.5, i.cloud / 100) : i.kind === "partly" ? 0.2 : 0;
    if (grey) { top = toHex(mix(top, i.night ? "#1a1e26" : "#5f6875", grey)); bot = toHex(mix(bot, i.night ? "#262b35" : "#a3abb5", grey)); }
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    let seed = Math.floor(sky.at / 36e5) || 7;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    if (e < -6) {   // stars, fewer behind clouds
      const n = Math.round(150 * (1 - Math.min(0.95, i.cloud / 100)));
      for (let s2 = 0; s2 < n; s2++) { c.globalAlpha = 0.25 + rnd() * 0.65; c.fillStyle = "#fff"; c.beginPath(); c.arc(rnd() * W, rnd() * H * 0.7, 0.8 + rnd() * 2.2, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
    }
    const veiled = ["cloudy", "rain", "snow", "storm", "fog"].includes(i.kind);
    if (e > -5) {   // the sun, along its arc from sunrise to sunset, as high as it really is
      const f = Math.max(-0.05, Math.min(1.05, (sky.at - sky.sunrise) / Math.max(1, sky.sunset - sky.sunrise)));
      const x = W * (0.1 + 0.8 * f), y = H * 0.56 - Math.max(-0.06, e / 55) * H * 0.8, r = 74;
      const low = e < 6;
      const gl = c.createRadialGradient(x, y, r * 0.3, x, y, r * (low ? 6 : 4.5));
      gl.addColorStop(0, low ? "rgba(255,170,90,.75)" : "rgba(255,240,200,.65)"); gl.addColorStop(1, "rgba(255,200,120,0)");
      c.globalAlpha = veiled ? 0.45 : 1; c.fillStyle = gl; c.fillRect(0, 0, W, H);
      c.fillStyle = low ? "#ffb04f" : "#fff4c9"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    }
    if (e < -3) {   // the moon, in its real phase
      const night = 864e5 - Math.max(1, sky.sunset - sky.sunrise);
      const f = Math.max(0, Math.min(1, (sky.at >= sky.sunset ? sky.at - sky.sunset : sky.at + 864e5 - sky.sunset) / night));
      const x = W * (0.16 + 0.68 * f), y = H * 0.2 - Math.sin(f * Math.PI) * H * 0.06, r = 58;
      c.globalAlpha = veiled ? 0.65 : 1;
      const gl = c.createRadialGradient(x, y, r, x, y, r * 3.2); gl.addColorStop(0, "rgba(230,235,255,.22)"); gl.addColorStop(1, "rgba(230,235,255,0)");
      c.fillStyle = gl; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
      c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
      c.fillStyle = "#f3efe2"; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      const illum = i.lit / 100, dir = i.ph < 0.5 ? -1 : 1;   // waxing: lit on the right (northern sky)
      c.fillStyle = "rgba(12,16,34,.9)"; c.beginPath(); c.arc(x + dir * 2 * r * illum * (sky.north === false ? -1 : 1), y, r * 1.02, 0, Math.PI * 2); c.fill();
      c.restore(); c.globalAlpha = 1;
    }
    if (i.cloud > 15 || veiled) {   // clouds
      const n = Math.round(Math.max(i.cloud, veiled ? 60 : 0) / 11);
      for (let q = 0; q < n; q++) {
        const cx = rnd() * W, cy = H * 0.04 + rnd() * H * 0.5, sz = 90 + rnd() * 170;
        c.fillStyle = i.night ? "rgba(150,160,180,.10)" : "rgba(255,255,255,.18)";
        for (let b2 = 0; b2 < 5; b2++) { c.beginPath(); c.ellipse(cx + (b2 - 2) * sz * 0.45, cy + (b2 % 2 ? -sz * 0.18 : 0), sz * 0.6, sz * 0.38, 0, 0, Math.PI * 2); c.fill(); }
      }
    }
    if (i.kind === "fog") { c.fillStyle = "rgba(215,220,228,.28)"; c.fillRect(0, 0, W, H); }
    if (i.kind === "rain" || i.kind === "storm") {
      c.strokeStyle = "rgba(205,222,255,.33)"; c.lineWidth = 3; c.lineCap = "round";
      const n = /heavy/.test(i.label) || i.kind === "storm" ? 260 : 160;
      for (let q = 0; q < n; q++) { const x = rnd() * (W + 200) - 100, y = rnd() * H, l = 34 + rnd() * 44; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.26, y + l); c.stroke(); }
    }
    if (i.kind === "snow") {
      const n = /heavy/.test(i.label) ? 320 : 200;
      for (let q = 0; q < n; q++) { c.globalAlpha = 0.45 + rnd() * 0.5; c.fillStyle = "#fff"; c.beginPath(); c.arc(rnd() * W, rnd() * H, 2 + rnd() * 5.5, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
    }
    if (i.kind === "snow" || (i.winter && i.frost)) {   // a snowy ground in winter
      c.fillStyle = "rgba(255,255,255,.16)";
      c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.93);
      for (let x = 0; x <= W; x += 60) c.lineTo(x, H * 0.93 - Math.sin(x / 140) * 14 - 8);
      c.lineTo(W, H); c.closePath(); c.fill();
    }
    g = c.createLinearGradient(0, 0, 0, H);   // a veil so the white text reads on any sky
    g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(0.5, "rgba(0,0,0,.14)"); g.addColorStop(1, "rgba(0,0,0,.42)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    return i;
  }
  function loadSky(s) {
    if (s.sky) { PC.skyState = "ready"; skyLine(); return; }
    PC.skyState = "loading"; skyLine();
    send("sky", { sid: s.id, at: Date.parse(s.end || s.start) });
  }
  function gotSky(p) {
    const s = S.history.sessions.find((x) => x.id === p.sid);
    if (!s) return;
    if (p.ok && p.sky) { s.sky = p.sky; send("sess-sky", { sid: s.id, sky: p.sky }); PC.skyState = "ready"; }
    else { PC.skyState = "error"; PC.skyErr = p.error || ""; }
    skyLine();
    if (PC.sid === s.id) drawCard();
  }
  function skyLine() {
    const el = $("#pc-sky");
    if (!el) return;
    const s = S.history.sessions.find((x) => x.id === PC.sid);
    el.hidden = PC.theme !== "sky";
    el.innerHTML = PC.skyState === "loading" ? "🌤 Looking up the sky over your workout…"
      : PC.skyState === "error" ? `Couldn't get your location or the weather. Allow Location for Scriptable in Settings › Privacy. <button class="link small" data-a="sky-retry">Try again</button>`
      : s && s.sky ? `${esc(skyText(s.sky))}<br><small class="muted">At ${new Date(s.sky.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}, when you finished. Your location is used only to ask for the weather.</small>` : "";
  }
  function drawQR(c, x, y, size) {
    const n = QR_SITE.n, cell = size / n;
    c.fillStyle = "#0e1116";
    QR_SITE.rows.split(",").forEach((h, r) => {
      const bits = h.split("").map((d) => parseInt(d, 16).toString(2).padStart(4, "0")).join("").slice(-n);
      for (let k = 0; k < n; k++) if (bits[k] === "1") c.fillRect(Math.floor(x + k * cell), Math.floor(y + r * cell), Math.ceil(cell), Math.ceil(cell));
    });
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  // The fact without AI, straight from Wikipedia. The card's heading already says "On this day in sport".
  const FACT_MAX = 185;   // what fits on the card
  const ACHIEVED = /\b(won|win(s|ning|ner)?|champions?|championships?|medal(s|ist|list)?|gold|silver|bronze|titles?|records?|captain\w*|first|fastest|scored|goalscorer|plays?|played|competes?|competed|represent\w*|coach\w*|manage[srd]*|hall of fame|ranked|olympi\w*)\b/i;
  function sentences(t) {   // split a bio into sentences, keeping initials and "Jr." together
    const out = [];
    String(t || "").split(" ").forEach((w) => {
      const last = out.length - 1, prev = last >= 0 ? out[last] : "";
      const ended = /[.!?]["')\]]*$/.test(prev) && !/(^|[\s.(])([A-Z]|Jr|Sr|St|Dr|Mr|Mrs|No|vs|c|b|née)\.$/.test(prev);
      if (last < 0 || (ended && /^["'(]?[A-Z0-9]/.test(w))) out.push(w); else out[last] = prev + " " + w;
    });
    return out.filter((x) => /[.!?]["')\]]*$/.test(x));   // a bio cut off in the middle of a sentence loses that sentence
  }
  function clipAt(t, max) {   // shorten at a comma or, failing that, a word
    if (t.length <= max) return t;
    const cut = t.slice(0, max - 1), i = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf("; "));
    return (i > max * 0.5 ? cut.slice(0, i) : cut.replace(/\s+\S*$/, "")).replace(/[,;:\s]+$/, "") + "…";
  }
  function factPlain(f) {
    const t = f.text.replace(/\s+/g, " ").replace(/\s*\((d|died|b)\.[^)]*\)/g, "").trim().replace(/\.$/, "");
    if (f.kind !== "born") return clipAt(`${f.year}: ${t}.`, FACT_MAX);
    const who = `Born in ${f.year}: ${t}.`, bio = sentences(f.about), room = FACT_MAX - who.length - 1;
    const did = bio.slice(1).filter((x) => ACHIEVED.test(x));
    const fits = did.find((x) => x.length <= room);
    if (fits) return `${who} ${fits}`;
    // the opening sentence often says it all: "… is a Norwegian footballer who plays as a striker for …"
    if (bio[0] && /\bwho\b|\bwinn/.test(bio[0])) return clipAt(`Born in ${f.year}: ${bio[0].replace(/\s*\([^)]*\)/g, "")}`, FACT_MAX);
    return did.length && room > 50 ? `${who} ${clipAt(did[0], room)}` : clipAt(who, FACT_MAX);
  }
  function loadFacts(s) {
    const d = new Date(s.start), md = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
    PC.md = md;
    if (FACTS[md] !== undefined) return pickFact(0);
    PC.factState = "loading"; factBox();
    send("sportfact", { sid: s.id, md });
  }
  function gotFacts(p) {
    if (!p || p.md !== PC.md) return;
    if (p.list === null) { PC.factState = "error"; factBox(); return; }
    const L = (p.list || []).map((f, i) => ({ ...f, i }));
    FACTS[p.md] = { born: L.filter((f) => f.kind === "born"), event: L.filter((f) => f.kind !== "born"), left: { born: [], event: [] }, seq: [] };
    pickFact(0);
  }
  // 🎲 deals facts in pairs, one birthday and one event in random order, so it's always 50:50.
  // Baltic facts come first, then 1950 onwards; when one kind runs out, it starts over.
  function dealFacts(D) {
    const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    const draw = (k) => {
      if (!D.left[k].length) D.left[k] = [...shuffle(D[k].filter((f) => f.baltic)), ...shuffle(D[k].filter((f) => !f.baltic && +f.year >= 1950)), ...shuffle(D[k].filter((f) => !f.baltic && !(+f.year >= 1950)))];
      return D.left[k].shift();
    };
    let kinds = shuffle(["born", "event"].filter((k) => D[k].length));
    if (!D.seq.length) kinds.sort((a, b) => D[b].some((f) => f.baltic) - D[a].some((f) => f.baltic));
    kinds.forEach((k) => D.seq.push(draw(k)));
  }
  async function pickFact(i) {
    const D = FACTS[PC.md];
    if (!D || !(D.born.length + D.event.length)) { PC.factState = "none"; PC.factLine = ""; factBox(); drawCard(); return; }
    while (D.seq.length <= i) dealFacts(D);
    PC.fi = i;
    const f = D.seq[i], key = PC.md + ":" + f.i, turn = PC.md + ":" + i;
    if (PC.lines[key]) { PC.factLine = PC.lines[key]; PC.factState = "ready"; factBox(); drawCard(); return; }
    const plain = PC.factLine = factPlain(f);
    const ask = S.ai.hasKey && (f.kind === "born" ? !!f.about : /…$/.test(plain));   // events are clear as they are, unless too long
    PC.factState = ask ? "writing" : "ready";
    factBox(); drawCard();
    if (!ask) { PC.lines[key] = plain; return; }
    const res = await aiCall("sport_fact",
      ["Write one short sports fact for a workout card, under the heading 'On this day in sport'.",
        "Neutral and factual: no jokes, no puns, no opinions, no exclamation marks, no emoji, no hashtags, and nothing about the reader or their workout.",
        "For a birthday, start with 'Born in <year>:', then the full name, the sport and country, and the most important thing the athlete did, or does now if still active.",
        "For an event, start with '<year>:' and say what happened.",
        "Use only what the source says; never add a result, number or date that isn't in it. At most 26 words and 170 characters. Plain English."].join(" "),
      { kind: f.kind === "born" ? "birthday" : "event", year: f.year, source: f.text, about: f.about || null },
      { type: "object", additionalProperties: false, required: ["line"], properties: { line: { type: "string" } } });
    const line = res && res.line ? String(res.line).replace(/\s+/g, " ").trim() : "";
    PC.lines[key] = factOk(f, line) ? line : plain;
    if (PC.md + ":" + PC.fi !== turn) return;   // moved on to another fact meanwhile
    PC.factLine = PC.lines[key];
    PC.factState = "ready";
    factBox(); drawCard();
  }
  function factOk(f, line) {   // the AI's line is used only when it names the athlete and adds no number of its own
    if (!line || line.length > FACT_MAX + 15) return false;
    const src = `${f.year} ${f.text} ${f.about}`.replace(/(\d),(?=\d)/g, "$1");
    if (!(line.replace(/(\d),(?=\d)/g, "$1").match(/\d+/g) || []).every((n) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(src))) return false;
    const name = f.text.split(",")[0].replace(/\s*\(.*$/, "").trim().split(" ").pop();
    return line.includes(String(f.year)) && (f.kind !== "born" || line.includes(name));
  }
  function factBox() {
    const el = $("#pc-fact");
    if (!el) return;
    const st = PC.factState;
    el.innerHTML = `<div class="pcf-h"><b>📅 On this day in sport</b>${PC.facts !== undefined ? `<button class="link small" data-a="fact-toggle">${PC.factOn ? "Hide" : "Show"}</button>` : ""}</div>
      <p class="pcf-t">${st === "loading" ? "Looking up today in sports history…" : st === "error" ? "Couldn't reach Wikipedia. Check the connection and try again." : st === "none" ? "No sports facts for this date." : esc(PC.factLine)}${st === "writing" ? ` <i class="pcf-ai">✨ writing it up…</i>` : ""}</p>
      ${st === "error" ? `<button class="chip" data-a="fact-retry">↻ Try again</button>` : st === "ready" || st === "writing" ? `<button class="chip" data-a="fact-next">🎲 Another fact</button>` : ""}`;
    el.classList.toggle("off", !PC.factOn);
  }

  function cardStats(s) {
    const v = volume(s.entries);
    let reps = 0;
    s.entries.forEach((en) => en.sets.forEach((x) => { if (x.r) reps += x.r; }));
    const kg = UNIT === "lb" ? v.v * 0.4536 : v.v;
    let i = FUN.length - 1;
    while (i >= 0 && FUN[i][0] > kg) i--;
    let eq = null;
    if (i >= 0) {
      const n = kg / FUN[i][0];
      eq = { emoji: FUN[i][3], text: n < 1.15 ? cap(FUN[i][1]) : `${n < 10 ? n.toFixed(1).replace(/\.0$/, "") : Math.round(n)} ${FUN[i][2]}` };
    } else if (kg > 0) eq = { emoji: FUN[0][3], text: `${Math.round((kg / FUN[0][0]) * 100)}% of ${FUN[0][1]}` };
    const groups = sessionGroups(s).map((g) => g.label);
    return { kg: v.v, sets: v.n, reps, ex: s.entries.length, mins: s.end ? minutesBetween(s.start, s.end) : null, eq, groups,
      date: new Date(s.start).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) };
  }
  function cardJokes(s, st) {
    const out = [];
    Object.values(s.strava || {}).forEach((post) => { if (post && post.title && !post.basic) out.push(post.title); });
    const eq = st.eq ? st.eq.text.replace(/^A |^An /, (m) => m.toLowerCase()) : "";
    const g = st.groups.length ? st.groups.join(" + ") : "Everything";
    out.push(
      st.eq ? `Lifted ${eq}. The ${st.eq.emoji} did not consent.` : "Warm-up complete. The weights are nervous.",
      `${g}: obliterated. Stairs: tomorrow's problem.`,
      `${st.reps} reps. The neighbours think I'm moving furniture.`,
      st.mins ? `${st.mins} minutes. ${fmtNum(Math.round(st.kg))} ${UNIT}. Zero excuses.` : `${fmtNum(Math.round(st.kg))} ${UNIT}. Zero excuses.`,
      "My couch filed a missing person report.",
      "Go to the f***g gym. ✔ Done.",
      st.eq ? `Today's cardio: carrying ${eq}.` : "Today's cardio: carrying the team.",
      "Sore today, strong tomorrow, insufferable forever.",
    );
    return [...new Set(out)];
  }
  function openCard(sid, b64, mode) {
    const s = S.history.sessions.find((x) => x.id === sid);
    if (!s) return;
    const go = (img) => {
      const m = mode || (img ? "photo" : "ach");
      if ($("#pc") && PC.mode !== m) closeCard();
      PC.sid = sid; PC.img = img; PC.mode = m;
      if (m === "ach" && !["45", "11", "story"].includes(PC.fmt)) PC.fmt = "45";
      if (m === "photo" && PC.fmt === "story") PC.fmt = "45";
      if (!$("#pc")) {
        const st = cardStats(s);
        PC.jokes = cardJokes(s, st);
        if (m === "ach") {   // the achievement line comes first, after an AI Strava title if there is one
          const hasAI = Object.values(s.strava || {}).some((x) => x && x.title && !x.basic);
          PC.jokes.splice(hasAI ? 1 : 0, 0, st.eq ? `Achievement unlocked: ${st.eq.text.replace(/^(A|An) /, (x) => x.toLowerCase())} lifted ${st.eq.emoji}` : "Achievement unlocked: first lift 💪");
        }
        PC.ji = 0; PC.cap = PC.jokes[0];
        const title = m === "ach" ? "Achievement card" : "Photo card";
        const el = document.createElement("div");
        el.id = "pc";
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-label", title);
        el.innerHTML = `<div class="pc-sheet"><div class="pc-head"><b>${title}</b><button class="pc-x" data-a="pc-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
          <canvas id="pc-cv" aria-label="Preview of the ${title.toLowerCase()}"></canvas>
          <div class="pc-opts"><div class="seg" id="pc-lay"></div><div class="seg" id="pc-fmt"></div></div>
          <div class="pc-caprow"><input id="pc-cap" maxlength="90" aria-label="Caption" autocomplete="off"><button class="pc-dice" data-a="pc-joke" aria-label="Another joke">🎲</button></div>
          ${m === "ach" ? `<p class="pc-sky" id="pc-sky" hidden></p><div class="pc-fact" id="pc-fact"></div><button class="chip pc-qr" data-a="pc-qr" aria-pressed="true">▦ QR code to the app: on</button>` : ""}
          <div class="pc-btns"><button class="primary" data-a="pc-save" data-v="save">Save to Photos</button><button class="secondary" data-a="pc-save" data-v="share">Share…</button></div>
          ${m === "photo" ? `<div class="pc-again"><button class="link small" data-a="pc-again" data-v="library">🖼 Choose another</button><button class="link small" data-a="pc-again" data-v="camera">📷 Take another</button></div>` : ""}</div>`;
        document.body.appendChild(el);
        document.body.classList.add("pc-open");
        const inp = $("#pc-cap");
        inp.value = PC.cap;
        inp.addEventListener("input", () => { PC.cap = inp.value; drawCard(); });
        el.addEventListener("click", (ev) => { if (ev.target === el) closeCard(); });
        if (m === "ach") { loadFacts(s); if (PC.theme === "sky") loadSky(s); }
      }
      pcChips();
      drawCard();
    };
    if (!b64) return go(null);
    const img = new Image();
    img.onload = () => go(img);
    img.src = "data:image/jpeg;base64," + b64;
  }
  function closeCard() {
    const el = $("#pc");
    if (el) el.remove();
    document.body.classList.remove("pc-open");
    PC.img = null;
  }
  function pcChips() {
    const lay = $("#pc-lay"), fmt = $("#pc-fmt");
    const ach = PC.mode === "ach";
    if (lay) lay.innerHTML = ach
      ? [["sky", "🌤 Sky"], ["night", "🌌 Night"], ["fire", "🔥 Fire"], ["lime", "🟢 Lime"]].map(([k, l]) => `<button data-a="pc-theme" data-v="${k}" aria-pressed="${PC.theme === k}">${l}</button>`).join("")
      : [["bold", "Bold"], ["poster", "Poster"], ["mini", "Minimal"]].map(([k, l]) => `<button data-a="pc-layout" data-v="${k}" aria-pressed="${PC.layout === k}">${l}</button>`).join("");
    if (fmt) fmt.innerHTML = (ach ? [["45", "4:5"], ["11", "Square"], ["story", "Story"]] : [["45", "4:5"], ["11", "Square"], ["orig", "Original"]])
      .map(([k, l]) => `<button data-a="pc-fmt" data-v="${k}" aria-pressed="${PC.fmt === k}">${l}</button>`).join("");
  }
  // Achievement card: no photo. Big numbers, the lift ladder (milestones passed, where you landed, what's next), vs last time.
  function drawAchievement(c, W, H, s, st, h) {
    const { pad, COND, SANS, kgTxt, wrap, rr, brand, shadow } = h;
    const TH = { sky: ["#0b1430", "#243a6b", "#ffe066"], night: ["#141a33", "#3a1250", "#ffd23f"], fire: ["#4a0c10", "#d9472a", "#ffe066"], lime: ["#0d2418", "#1d6a3c", "#d9ff4a"] }[PC.theme] || ["#141a33", "#3a1250", "#ffd23f"];
    const skyOn = PC.theme === "sky" && s.sky;
    const hi = TH[2], sq = PC.fmt === "11", story = PC.fmt === "story";
    const toU = (k) => (UNIT === "lb" ? k / 0.4536 : k);
    const short = (f) => cap(f[1].replace(/^(a|an) /, ""));
    let skyI = null;
    if (skyOn) skyI = drawSky(c, W, H, s.sky);
    else {
      const g = c.createLinearGradient(0, 0, W * 0.4, H);
      g.addColorStop(0, TH[0]); g.addColorStop(1, TH[1]);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.save(); c.globalAlpha = 0.05; c.fillStyle = "#fff"; c.translate(W * 0.82, H * 0.24);   // light rays
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(1600, -110); c.lineTo(1600, 110); c.closePath(); c.fill(); }
      c.restore();
    }
    const kgK = UNIT === "lb" ? st.kg * 0.4536 : st.kg;
    let pi = FUN.length - 1;
    while (pi >= 0 && FUN[pi][0] > kgK) pi--;
    if (pi >= 0 && !skyOn) { c.save(); c.globalAlpha = 0.09; c.fillStyle = "#fff"; c.font = `${Math.round(W * 0.6)}px ${SANS}`; c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText(FUN[pi][3], W + 60, H * 0.5); c.restore(); }
    const past = S.history.sessions.filter((x) => x.end && x.start <= s.start).sort((a, b) => a.start.localeCompare(b.start));
    const prev = past.filter((x) => x.id !== s.id).pop();
    const prevKg = prev ? volume(prev.entries).v : null;
    const fact = PC.factOn && (PC.factState === "ready" || PC.factState === "writing") && PC.factLine ? PC.factLine : "";
    const fsm = sq || (!story && fact.length > 150), ffs = fsm ? 28 : 32, flh = fsm ? 35 : 41;   // long facts in smaller type, so 4:5 keeps its margin
    c.font = `700 ${ffs}px ${SANS}`;
    const factLines = fact ? wrap(fact, W - pad * 2 - 52, story ? 5 : sq ? 3 : 4) : [];
    const cmpOne = sq || (fact && !story);   // with a fact, the comparison becomes one line (Story has room for both)
    c.font = `800 ${sq ? 42 : 54}px ${SANS}`;
    const capLines = PC.cap && !(fact && sq) ? wrap(PC.cap, W - pad * 2, 2) : [];
    const hs = { head: 56, cap: capLines.length * (sq ? 50 : 66), hero: sq ? 250 : 300, stats: sq ? 118 : 132, ladder: sq ? 258 : 290,
      fact: factLines.length ? 56 + factLines.length * flh + 16 : 0, cmp: prev ? (cmpOne ? 48 : 230) : 0 };
    const order = ["head", "cap", "hero", "stats", "ladder", "fact", "cmp"].filter((k) => hs[k] > 0);
    const sum = order.reduce((a, k) => a + hs[k], 0);
    const gap = Math.max(12, Math.min(story ? 120 : 64, (H - pad * 2 - sum) / (order.length - 1)));
    let y = pad + Math.max(0, (H - pad * 2 - sum - gap * (order.length - 1)) / 2);
    c.textBaseline = "alphabetic";
    for (const k of order) {
      if (k === "head") {
        brand(pad, y + 44, "left", 48, "#fff");
        c.font = `700 30px ${SANS}`; c.fillStyle = "rgba(255,255,255,.8)"; c.textAlign = "right";
        c.fillText(skyI ? `${skyI.icon} ${Math.round(s.sky.temp) > 0 ? "+" : Math.round(s.sky.temp) < 0 ? "−" : ""}${Math.abs(Math.round(s.sky.temp))}° · ${s.sky.place ? s.sky.place + " · " : ""}${st.date}` : `🏆 ${st.date}`, W - pad, y + 42);
      } else if (k === "cap") {
        c.font = `800 ${sq ? 42 : 54}px ${SANS}`; c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "top"; shadow(true);
        capLines.forEach((l, i) => c.fillText(l, pad, y + i * (sq ? 50 : 66)));
        shadow(false); c.textBaseline = "alphabetic";
      } else if (k === "hero") {
        const base = y + (sq ? 178 : 214);
        const tile = PC.qr ? (sq ? 176 : 220) : 0;
        if (tile) {   // QR code to the app's site, in a white tile on the right
          const tx = W - pad - tile, ty = y + 6, qs = tile - 46;
          c.fillStyle = "#fff"; rr(tx, ty, tile, tile, 20); c.fill();
          drawQR(c, tx + (tile - qs) / 2, ty + 12, qs);
          c.fillStyle = "#0e1116"; c.font = `900 ${sq ? 17 : 19}px ${SANS}`; c.textAlign = "center"; c.fillText("GET GO2FGYM", tx + tile / 2, ty + tile - 12);
        }
        c.font = `900 64px ${COND}`; const uw = Math.max(c.measureText(UNIT.toUpperCase()).width, c.measureText("LIFTED").width);
        let fs = sq ? 190 : 236;
        c.font = `900 ${fs}px ${COND}`;
        const avail = W - pad - (tile ? tile + 24 : 0) - (pad - 6) - 18 - uw;
        if (c.measureText(kgTxt).width > avail) fs = Math.floor((fs * avail) / c.measureText(kgTxt).width);
        c.textAlign = "left"; c.fillStyle = "#fff"; c.font = `900 ${fs}px ${COND}`; shadow(true);
        c.fillText(kgTxt, pad - 6, base); const kw = c.measureText(kgTxt).width; shadow(false);
        c.font = `900 ${sq ? 54 : 64}px ${COND}`; c.fillStyle = hi;
        c.fillText(UNIT.toUpperCase(), pad + kw + 18, base - (sq ? 74 : 92)); c.fillText("LIFTED", pad + kw + 18, base - 18);
        if (st.eq) { c.font = `800 ${sq ? 44 : 52}px ${SANS}`; c.fillStyle = hi; c.fillText(`= ${st.eq.text} ${st.eq.emoji}`, pad, base + (sq ? 62 : 76)); }
      } else if (k === "stats") {
        const cells = [[st.mins ? String(st.mins) : "–", "minutes"], [String(st.sets), "sets"], [String(st.reps), "reps"], [String(st.ex), "exercises"]];
        const bw = (W - pad * 2 - 3 * 16) / 4, bh = hs.stats;
        cells.forEach(([v, l], i) => {
          const x = pad + i * (bw + 16);
          c.fillStyle = "rgba(255,255,255,.10)"; rr(x, y, bw, bh, 22); c.fill();
          c.textAlign = "center"; c.fillStyle = "#fff"; c.font = `900 ${sq ? 60 : 68}px ${COND}`; c.fillText(v, x + bw / 2, y + (sq ? 68 : 76));
          c.fillStyle = "rgba(255,255,255,.7)"; c.font = `700 24px ${SANS}`; c.fillText(l.toUpperCase(), x + bw / 2, y + (sq ? 100 : 112));
        });
      } else if (k === "ladder") {
        c.textAlign = "left"; c.fillStyle = hi; c.font = `800 26px ${SANS}`; c.fillText("THE LIFT LADDER", pad, y + 26);
        const from = Math.max(0, Math.min(pi - 3, FUN.length - 6));
        const idx = []; for (let i = from; i < FUN.length && idx.length < 6; i++) { if (i > pi + 2) break; idx.push(i); }
        const n = idx.length, x0 = pad + 56, x1 = W - pad - 56, ly = y + (sq ? 132 : 146), r = sq ? 44 : 50;
        const X = (j) => (n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * j) / (n - 1));
        const jPi = idx.indexOf(pi), jNext = idx.indexOf(pi + 1);
        const p = pi >= 0 && FUN[pi + 1] ? (kgK - FUN[pi][0]) / (FUN[pi + 1][0] - FUN[pi][0]) : pi < 0 ? kgK / FUN[0][0] : 1;
        const youX = jNext < 0 ? X(n - 1) : jPi < 0 ? x0 - 40 + (X(jNext) - x0 + 40) * p : X(jPi) + (X(jNext) - X(jPi)) * p;
        c.lineCap = "round";
        c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 8; c.setLineDash([2, 16]); c.beginPath(); c.moveTo(x0, ly); c.lineTo(x1, ly); c.stroke(); c.setLineDash([]);
        c.strokeStyle = hi; c.lineWidth = 10; c.beginPath(); c.moveTo(Math.min(x0, youX), ly); c.lineTo(youX, ly); c.stroke();
        const lab = (n > 4 ? (W - pad * 2) / n : 200) - 8;
        const fit = (t, f) => { c.font = f; let u = t; while (u.length > 3 && c.measureText(u).width > lab) u = u.slice(0, -2); return u === t ? t : u.replace(/\s+$/, "") + "…"; };
        idx.forEach((fi, j) => {
          const f = FUN[fi], x = X(j), done = fi <= pi, next = fi === pi + 1;
          c.beginPath(); c.arc(x, ly, r, 0, Math.PI * 2);
          c.fillStyle = done ? hi : next ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.07)"; c.fill();
          if (next) { c.strokeStyle = hi; c.lineWidth = 4; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); }
          c.save(); c.globalAlpha = done || next ? 1 : 0.4; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `${Math.round(r * 1.15)}px ${SANS}`; c.fillText(f[3], x, ly + 3); c.restore();   // emoji take the fill's alpha: keep it opaque
          if (done) { c.beginPath(); c.arc(x + r * 0.72, ly - r * 0.72, 17, 0, Math.PI * 2); c.fillStyle = "#2ec85a"; c.fill(); c.fillStyle = "#fff"; c.font = `900 20px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("✓", x + r * 0.72, ly - r * 0.72 + 1); }
          c.textBaseline = "alphabetic"; c.textAlign = "center";
          c.fillStyle = done ? "#fff" : next ? hi : "rgba(255,255,255,.5)";
          c.font = `800 ${sq ? 24 : 27}px ${SANS}`; c.fillText(`${fmtNum(Math.round(toU(f[0])))} ${UNIT}`, x, ly + r + 36);
          const sub = next ? `${fmtNum(Math.round(toU(f[0]) - st.kg))} to go` : done || fi === pi + 2 ? short(f) : "";
          const sf = `${next ? 800 : 600} ${sq ? 20 : 22}px ${SANS}`;
          c.fillStyle = next ? hi : "rgba(255,255,255,.7)"; c.fillText(fit(sub, sf), x, ly + r + 66);
        });
        // you are here
        c.beginPath(); c.arc(youX, ly, 13, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 5; c.strokeStyle = hi; c.stroke();
        c.font = `900 26px ${COND}`; const yt = "YOU"; const yw = c.measureText(yt).width + 26;
        const px = Math.max(pad, Math.min(W - pad - yw, youX - yw / 2)), py = ly - r - 50;
        c.fillStyle = "#fff"; rr(px, py, yw, 36, 18); c.fill();
        c.beginPath(); c.moveTo(youX - 9, py + 36); c.lineTo(youX + 9, py + 36); c.lineTo(youX, py + 46); c.closePath(); c.fill();
        c.fillStyle = "#14181c"; c.textAlign = "center"; c.fillText(yt, px + yw / 2, py + 28);
      } else if (k === "fact") {
        c.fillStyle = "rgba(0,0,0,.28)"; rr(pad, y, W - pad * 2, hs.fact, 22); c.fill();
        c.textAlign = "left"; c.fillStyle = hi; c.font = `800 22px ${SANS}`; c.fillText("📅 ON THIS DAY IN SPORT", pad + 26, y + 40);
        c.fillStyle = "#fff"; c.font = `700 ${ffs}px ${SANS}`;
        factLines.forEach((l, i) => c.fillText(l, pad + 26, y + 46 + (i + 1) * flh - 6));
      } else if (k === "cmp") {
        const d = st.kg - prevKg, up = d >= 0, pct = prevKg ? Math.round((Math.abs(d) / prevKg) * 100) : 0;
        const col = up ? "#5ee08a" : "#ff8f8f", when = new Date(prev.start).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
        c.textAlign = "left";
        if (cmpOne) {
          c.font = `800 34px ${SANS}`; c.fillStyle = col;
          c.fillText(`${up ? "▲" : "▼"} ${up ? "+" : "−"}${fmtNum(Math.round(Math.abs(d)))} ${UNIT} (${pct}%) vs last time, ${when}`, pad, y + 38);
        } else {
          c.fillStyle = hi; c.font = `800 26px ${SANS}`; c.fillText("VS LAST TIME", pad, y + 26);
          c.fillStyle = col; c.font = `900 84px ${COND}`; c.fillText(`${up ? "+" : "−"}${fmtNum(Math.round(Math.abs(d)))} ${UNIT}`, pad, y + 112);
          c.font = `800 32px ${SANS}`; c.fillText(`${up ? "▲" : "▼"} ${pct}% ${up ? "more" : "less"}`, pad, y + 158);
          c.fillStyle = "rgba(255,255,255,.75)"; c.font = `600 26px ${SANS}`; c.fillText(`${when}: ${fmtNum(Math.round(prevKg))} ${UNIT}`, pad, y + 198);
          const bars = past.slice(-6), max = Math.max(...bars.map((x) => volume(x.entries).v), 1);
          const ax = W / 2 + 30, aw = W - pad - ax, top = y + 20, bh2 = 160, gw = 14, bw = (aw - gw * (bars.length - 1)) / bars.length;
          bars.forEach((x, i) => {
            const v = volume(x.entries).v, hh = Math.max(6, (v / max) * bh2), bx = ax + i * (bw + gw), me = x.id === s.id;
            c.fillStyle = me ? hi : "rgba(255,255,255,.3)"; rr(bx, top + bh2 - hh, bw, hh, Math.min(10, bw / 3)); c.fill();
            c.fillStyle = me ? hi : "rgba(255,255,255,.65)"; c.font = `${me ? 800 : 600} 20px ${SANS}`; c.textAlign = "center";
            c.fillText(me ? "TODAY" : new Date(x.start).toLocaleDateString(undefined, { weekday: "short" }).toUpperCase(), bx + bw / 2, top + bh2 + 30);
          });
        }
      }
      y += hs[k] + gap;
    }
  }
  function cardData() {
    const cv = $("#pc-cv");
    try { return cv ? cv.toDataURL("image/jpeg", 0.9).split(",")[1] : ""; } catch (e) { return ""; }
  }
  function drawCard() {
    const cv = $("#pc-cv"), img = PC.img, ach = PC.mode === "ach";
    const s = S.history.sessions.find((x) => x.id === PC.sid);
    if (!cv || !s || (!ach && !img)) return;
    const W = 1080;
    const H = PC.fmt === "45" ? 1350 : PC.fmt === "11" ? 1080 : PC.fmt === "story" ? 1920 : Math.max(720, Math.min(1920, Math.round((W * img.naturalHeight) / img.naturalWidth)));
    cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    if (!ach) {
      const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);   // cover, centred
      const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      c.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    const st = cardStats(s);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#e04a5a";
    const COND = '"Avenir Next Condensed","AvenirNextCondensed-Heavy","Arial Narrow",sans-serif';
    const SANS = '-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif';
    const kgTxt = fmtNum(Math.round(st.kg));
    const line2 = [st.mins ? `⏱ ${st.mins} min` : "", `${st.sets} sets`, `${st.reps} reps`, `${st.ex} exercises`].filter(Boolean);
    const shadow = (on) => { c.shadowColor = on ? "rgba(0,0,0,.55)" : "transparent"; c.shadowBlur = on ? 18 : 0; c.shadowOffsetY = on ? 3 : 0; };
    const wrap = (text, maxW, maxLines) => {
      const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
      let cur = "";
      words.forEach((w) => { const t = cur ? cur + " " + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
      return lines;
    };
    const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const brand = (x, y, align, size, color) => {
      c.textAlign = align; c.textBaseline = "alphabetic";
      c.font = `900 ${size}px ${COND}`;
      const a = "GO2", b = "F", d = "GYM";
      const wa = c.measureText(a).width, wb = c.measureText(b).width, wd = c.measureText(d).width, tot = wa + wb + wd;
      let x0 = align === "right" ? x - tot : align === "center" ? x - tot / 2 : x;
      c.textAlign = "left";
      c.fillStyle = color; c.fillText(a, x0, y); c.fillStyle = "#b7e34a"; c.fillText(b, x0 + wa, y); c.fillStyle = color; c.fillText(d, x0 + wa + wb, y);
    };
    const pad = 64;
    if (ach) return drawAchievement(c, W, H, s, st, { pad, accent, COND, SANS, kgTxt, wrap, rr, brand, shadow });
    if (PC.layout === "bold") {
      let g = c.createLinearGradient(0, H * 0.38, 0, H);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.55, "rgba(0,0,0,.62)"); g.addColorStop(1, "rgba(0,0,0,.88)");
      c.fillStyle = g; c.fillRect(0, H * 0.38, W, H * 0.62);
      g = c.createLinearGradient(0, 0, 0, H * 0.3);
      g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 0, W, H * 0.3);
      c.font = `800 58px ${SANS}`; c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "top"; shadow(true);
      wrap(PC.cap, W - pad * 2, 3).forEach((l, i) => c.fillText(l, pad, pad + i * 70));
      shadow(false);
      let y = H - pad;
      brand(pad, y, "left", 44, "#fff");
      c.font = `600 34px ${SANS}`; c.fillStyle = "rgba(255,255,255,.8)"; c.textAlign = "right"; c.fillText(st.date, W - pad, y);
      y -= 74;
      c.font = `700 38px ${SANS}`; c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(line2.join("   ·   "), pad, y);
      y -= 70;
      if (st.eq) { c.font = `800 52px ${SANS}`; c.fillStyle = "#ffd23f"; c.fillText(`= ${st.eq.text} ${st.eq.emoji}`, pad, y); y -= 78; }
      c.font = `900 210px ${COND}`; c.fillStyle = "#fff"; shadow(true); c.fillText(kgTxt, pad, y); const kw = c.measureText(kgTxt).width; shadow(false);
      c.font = `900 64px ${COND}`; c.fillStyle = accent; c.fillText(`${UNIT.toUpperCase()} LIFTED`, pad + kw + 22, y - 18);
    } else if (PC.layout === "poster") {
      c.font = `900 64px ${COND}`;
      const lines = wrap(PC.cap.toUpperCase(), W - pad * 2, 3);
      const bandH = pad + lines.length * 70 + 40;
      c.fillStyle = accent; c.fillRect(0, 0, W, bandH);
      c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "top";
      lines.forEach((l, i) => c.fillText(l, pad, pad - 6 + i * 70));
      const boxH = 300, by = H - boxH - pad;
      c.fillStyle = "rgba(255,255,255,.94)"; rr(pad, by, W - pad * 2, boxH, 34); c.fill();
      const cells = [[kgTxt, `${UNIT} lifted`], [st.mins ? String(st.mins) : String(st.ex), st.mins ? "minutes" : "exercises"], [String(st.sets), "sets"], [String(st.reps), "reps"]];
      const cw = (W - pad * 2) / cells.length;
      cells.forEach(([v, l], i) => {
        const cx = pad + cw * i + cw / 2;
        c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.fillStyle = "#14181c"; c.font = `900 ${v.length > 5 ? 76 : 92}px ${COND}`; c.fillText(v, cx, by + 150);
        c.fillStyle = "#5a636c"; c.font = `700 30px ${SANS}`; c.fillText(l.toUpperCase(), cx, by + 198);
      });
      c.fillStyle = "#14181c"; c.font = `700 36px ${SANS}`; c.textAlign = "left";
      c.fillText(st.eq ? `${st.eq.emoji}  = ${st.eq.text}` : st.date, pad + 34, by + boxH - 34);
      brand(W - pad - 34, by + boxH - 32, "right", 40, "#14181c");
    } else {
      // size the box to what it holds
      const statsTxt = line2.slice(0, 3).join(" · "), eqTxt = st.eq ? `= ${st.eq.text} ${st.eq.emoji}` : "";
      c.font = `900 118px ${COND}`; const kw2 = c.measureText(kgTxt).width;
      c.font = `900 44px ${COND}`; const uw = c.measureText(UNIT.toUpperCase()).width;
      c.font = `600 32px ${SANS}`; const sw = c.measureText(statsTxt).width;
      c.font = `700 34px ${SANS}`; const ew = eqTxt ? c.measureText(eqTxt).width : 0;
      const bw = Math.min(W - pad * 2, Math.max(kw2 + 10 + uw, sw, ew) + 68);
      const rows = [128, 54].concat(eqTxt ? [52] : []).concat([58]);
      const bh = rows.reduce((a2, b2) => a2 + b2, 0) + 24, bx = pad, by2 = H - bh - pad;
      c.fillStyle = "rgba(15,17,20,.72)"; rr(bx, by2, bw, bh, 30); c.fill();
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      let yy = by2 + 128;
      c.fillStyle = "#fff"; c.font = `900 118px ${COND}`; c.fillText(kgTxt, bx + 34, yy);
      c.fillStyle = accent; c.font = `900 44px ${COND}`; c.fillText(UNIT.toUpperCase(), bx + 44 + kw2, yy - 2);
      yy += 54; c.fillStyle = "rgba(255,255,255,.85)"; c.font = `600 32px ${SANS}`; c.fillText(statsTxt, bx + 34, yy);
      if (eqTxt) { yy += 52; c.fillStyle = "#ffd23f"; c.font = `700 34px ${SANS}`; c.fillText(eqTxt, bx + 34, yy); }
      brand(bx + 34, yy + 58, "left", 32, "#fff");
      if (PC.cap) {
        c.font = `800 46px ${SANS}`; c.textAlign = "left"; c.textBaseline = "top"; c.fillStyle = "#fff"; shadow(true);
        wrap(PC.cap, W - pad * 2, 2).forEach((l, i) => c.fillText(l, pad, pad + i * 56));
        shadow(false);
      }
    }
  }

  function stravaTemplate(s) {
    const groups = sessionGroups(s).map((g) => g.label);
    const v = volume(s.entries);
    const pbs = personalBests(s);
    const title = `${groups.length ? groups.join(" + ") : "Strength"} at home`;
    const lines = [
      `${s.end ? `${minutesBetween(s.start, s.end)} min home strength session, ` : "Home strength session, "}${plural(v.n, "set")}${v.v ? `, ${fmtNum(v.v)} ${UNIT} lifted` : ""}.`,
      ...[...s.entries].sort((a, b) => b.sets.length - a.sets.length).slice(0, 4).map(liftLine),
    ];
    if (pbs.length) lines.push(`New best: ${pbs.join(", ")}.`);
    return { title, description: lines.join("\n"), basic: true };
  }
  async function stravaPost(id, mode) {
    const s = S.history.sessions.find((x) => x.id === id);
    if (!s || S.aiBusy) return;
    if (!S.ai.hasKey) return toast("Add a Claude or OpenAI key in AI settings first.", true);
    const start = new Date(s.start);
    const v = volume(s.entries);
    const input = {
      mode,
      workout: {
        date: isoDay(s.start), weekday: start.toLocaleDateString("en", { weekday: "long" }),
        start_time: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        early_start: start.getHours() < 8, duration_minutes: s.end ? minutesBetween(s.start, s.end) : null,
        title: s.title || null, muscle_groups: sessionGroups(s).map((g) => g.label),
        total_sets: v.n, total_kg_lifted: Math.round(v.v),
        exercises: s.entries.map((en) => ({ lifts: liftLine(en), previous: previousFor(en.id, s.start) })),
        personal_bests_today: personalBests(s),
      },
    };
    const instructions = [
      "You write the title and description for a Strava activity: a home strength workout. Write in English.",
      "Use only the facts given. Never invent numbers, exercises, places or people.",
      "Title: at most 8 words, at most one emoji.",
      "Description: 2 to 5 short lines separated by newlines. You may list 2 to 4 key lifts like 'Dumbbell Bench Press: 3×10 @ 22 kg'. Mention personal bests if there are any. At most 500 characters. No hashtags.",
      "Never mock body, weight, age or looks.",
      STRAVA_TONE[mode],
    ].join(" ");
    S.aiBusy = `st:${id}`;
    render();
    const res = await aiCall("strava_post", instructions, input, STRAVA_SCHEMA);
    S.aiBusy = null;
    const s2 = S.history.sessions.find((x) => x.id === id);
    if (res && res.title && s2) {
      const s = s2;
      s.strava = Object.assign({}, s.strava, { [mode]: { title: String(res.title).slice(0, 120), description: String(res.description || "").slice(0, 700), by: res._by || "" } });
      S.stravaMode[id] = mode;
      send("save", { session: s });
    }
    render();
  }
  function renderStrava(s) {
    // Without a key only the Neutral template is offered: AI tones are hidden, not disabled.
    const mode = S.ai.hasKey ? S.stravaMode[s.id] || S.ai.stravaMode : "neutral";
    const busy = S.aiBusy === `st:${s.id}`;
    let post = s.strava && s.strava[mode];
    if (!post && !S.ai.hasKey && mode === "neutral") post = stravaTemplate(s);
    const modes = S.ai.hasKey ? STRAVA_MODES : STRAVA_MODES.filter((x) => x.key === "neutral");
    const seg = `<div class="seg">${modes.map((x) => `<button data-a="st-mode" data-v="${esc(s.id)}|${x.key}" aria-pressed="${mode === x.key}" ${S.aiBusy ? "disabled" : ""}>${x.label}</button>`).join("")}</div>`;
    let body;
    if (busy) body = `<p class="busy small">Writing a ${mode} title and description…</p>`;
    else if (post)
      body = `${post.basic ? `<span class="badge-ex">Template — no AI</span>` : `<span class="badge-ai">${esc(post.by ? `✦ AI-written by ${post.by}` : "✦ AI-written")}</span>`}<div class="st-post"><p class="st-title">${esc(post.title)}</p><p class="st-desc">${esc(post.description)}</p></div>
        <div class="st-actions"><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|title">Copy title</button><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|description">Copy description</button><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|both">Copy both</button></div>
        ${post.basic ? `<p class="muted small">Add a Claude or OpenAI key in AI settings (Train tab, bottom) for AI-written posts in any tone.</p>` : `<button class="link small" data-a="st-gen" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>Write another ${mode} version</button>`}`;
    else body = `<button class="ai-btn" data-a="st-gen" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>✨ Write a ${mode} Strava post</button>`;
    return `<div class="strava"><p class="kicker st-k">Strava post</p>${seg}${body}
      <div class="pc-btn"><span>📸</span><span><b>Photo card</b><small>Your photo with today's stats and a joke on top</small></span></div>
      <div class="pc-src"><button class="chip" data-a="pc-pick" data-v="${esc(s.id)}|library">🖼 Choose photo</button><button class="chip" data-a="pc-pick" data-v="${esc(s.id)}|camera">📷 Take photo</button></div>
      <button class="ach-btn" data-a="ach-open" data-v="${esc(s.id)}"><span class="ach-i">🏆</span><span><b>Achievement card</b><small>What you lifted as a ladder of cows, cars and dinosaurs, what's next, and vs last time. No photo needed.</small></span><span class="ach-go">›</span></button></div>`;
  }

  function renderTabs() {
    const n = S.session ? S.session.entries.length : 0;
    $tabs.innerHTML = TABS.map((t) => `<button data-a="tab" data-v="${t.key}"${S.tab === t.key ? ' aria-current="page"' : ""}>
      ${ICON[t.key]}<span>${t.label}${t.key === "workout" && n ? ` (${n})` : ""}</span></button>`).join("");
  }

  // ------------------------------------------------ render
  const viewKey = () => (!S.consent ? "consent" : S.showDisclaimer ? "disclaimer" : S.detailId ? `detail:${S.detailId}` : S.tab === "train" ? `train:${S.trainView}` : S.tab);
  let currentKey = null;
  function render() {
    const key = viewKey();
    const same = currentKey === key;
    const y = window.scrollY;
    if (currentKey && !same) S.scroll[currentKey] = y;
    // Switching exercises inside the gallery keeps the filmstrip itself (no redraw, no flicker) and the page position.
    const keepStrip = S.detailId && currentKey && currentKey.startsWith("detail:") && key.startsWith("detail:") ? $("#gal-strip") : null;
    const gk = keepStrip ? { keep: keepStrip, left: keepStrip.scrollLeft, switched: !same } : null;
    $app.innerHTML = !S.consent || S.showDisclaimer ? renderDisclaimer()
      : S.detailId ? renderDetail()
      : S.tab === "train" ? (!S.lib.length ? renderHome() : S.trainView === "list" ? renderList() : S.trainView === "ai" ? renderBuilder() : S.trainView === "plan" ? renderPlan() : renderHome())
      : S.tab === "workout" ? renderWorkout() : S.tab === "progress" ? renderProgress() : S.tab === "body" ? renderBody() : renderHistory();
    if (S.consent) renderTabs();
    else $tabs.innerHTML = "";
    updateLast();
    equalizeDuo();
    if ($("#show")) updateShow();
    window.scrollTo(0, same || (gk && gk.switched) ? y : key.startsWith("detail:") ? 0 : S.scroll[key] || 0);
    if (S.anchor) {   // put the tapped set (or card) back where the finger was, before anything is painted
      const a = S.anchor;
      S.anchor = null;
      const card = same && S.tab === "workout" && !S.detailId && Date.now() - a.t < 2000 && a.id
        ? [...document.querySelectorAll("#app .entry[data-id]")].find((x) => x.dataset.id === a.id) : null;
      if (card) {
        const rows = [...card.querySelectorAll(".set-row:not(.head)")];
        const ref = a.si >= 0 && rows[a.si] ? rows[a.si] : card;
        const d = ref.getBoundingClientRect().top - a.y;
        if (Math.abs(d) >= 1) window.scrollBy(0, d);
        if (!card.classList.contains("done-row")) revealSoon(a.id);   // then make sure the whole card shows, and keeps showing
      }
    }
    currentKey = key;
    if (S.detailId) { want(S.detailId); galleryAfterRender(gk); }
    else if (S.tab === "train" && (S.trainView === "list" || S.trainView === "plan")) observeThumbs();
  }

  function tick() {
    const el = $("#rest");
    const now = Date.now();
    if (S.rest.end) {
      const left = Math.ceil((S.rest.end - now) / 1000);
      el.hidden = false;
      if (left > 0) {
        el.classList.remove("go");
        el.querySelector(".rest-time").textContent = mmss(left);
        el.style.setProperty("--p", String(1 - left / (S.rest.total || 1)));
      } else {
        if (!S.rest.beeped) {
          S.rest.beeped = true;
          beep();
          releaseAudio(1500);
          if (restSound) { restSound = false; audioOffSoon(2000); }   // after the beep, other music can play again
          el.classList.add("go");
          el.querySelector(".rest-time").textContent = "Go";
          document.body.classList.remove("restgo"); void document.body.offsetWidth; document.body.classList.add("restgo");
          setTimeout(() => document.body.classList.remove("restgo"), 1800);
          el.style.setProperty("--p", "1");
        }
        if (now - S.rest.end > 4000) S.rest.end = 0;
      }
    } else {
      el.hidden = true;
      releaseAudio(300);
      if (restSound) { restSound = false; audioOff(); }   // skipped, finished or discarded before the beep
    }
    const e2 = $("#elapsed");
    if (e2 && S.session) e2.textContent = elapsed(S.session.start);
    const wc = $("#wclock");
    if (wc && S.session) wc.textContent = clock(S.session.start);
    const shc = $("#sh-clock");
    if (shc && S.session) shc.textContent = clock(S.session.start);
    const shr = $("#sh-rest");
    if (shr) { const left = S.rest.end ? Math.ceil((S.rest.end - Date.now()) / 1000) : 0; shr.textContent = left > 0 ? `Rest ${mmss(left)}` : ""; }
    showRest();
  }

  // ------------------------------------------------ interactions
  let armT = null;
  function arm(key, fn) {
    clearTimeout(armT);
    if (S.armed === key) { S.armed = null; fn(); return; }
    S.armed = key;
    render();
    armT = setTimeout(() => { if (S.armed === key) { S.armed = null; render(); } }, 3000);
  }
  const ij = (v) => v.split(":").map(Number);

  const A = {
    builder: () => openBuilder(),
    "b-chip": (v) => {
      const b = S.builder;
      if (v === "auto") b.groups = [];
      else if (v.startsWith("g:")) { const k = v.slice(2); b.groups = b.groups.includes(k) ? b.groups.filter((x) => x !== k) : b.groups.concat(k); }
      else if (v.startsWith("e:")) { const q = v.slice(2); b.equipment = b.equipment.includes(q) ? b.equipment.filter((x) => x !== q) : b.equipment.concat(q); }
      render();
    },
    "b-min": (v) => { S.builder.minutes = +v; render(); },
    "b-int": (v) => { S.builder.intensity = v; render(); },
    "b-edit": () => { S.trainView = "ai"; render(); },
    build: () => buildPlan(),
    "plan-start": () => (S.session && S.session.entries.length ? arm("plan-start", startPlan) : startPlan()),
    analyze: (v) => analyze(v),
    reanalyze: (v) => { const s = S.history.sessions.find((x) => x.id === v); if (s && !S.aiBusy) { delete s.ai; analyze(v); } },
    goal: (v) => { if (!GOALS.some((g) => g.key === v)) return; S.goal = v; send("set", { k: "goal", v }); render(); },
    "build-goal": () => buildNextNow(true),
    "body-ai": () => { flushBody(); bodyReport(); },
    "body-edit": () => { flushBody(); S.bodyEdit = S.bodyEdit !== true; if (!S.bodyEdit) window.scrollTo({ top: 0 }); render(); },
    "body-sex": (v) => { flushBody(); if (v !== "m" && v !== "f") return; bodyP().sex = v; S.body.pAt = new Date().toISOString(); saveBody(); render(); },
    "body-sport": (v) => {
      flushBody();
      if (!sportOf(v)) return;
      const p = bodyP(), list = p.sports || [];
      p.sports = list.some((x) => x.k === v) ? list.filter((x) => x.k !== v) : list.concat({ k: v });
      S.body.pAt = new Date().toISOString(); saveBody(); render();
    },
    "body-build": (v) => buildForSport(v),
    "sess-rpe": (v) => {
      const i = String(v).lastIndexOf(":"), id = String(v).slice(0, i), r = +String(v).slice(i + 1);
      const x = S.history.sessions.find((y) => y.id === id);
      if (!x || !(r >= 1 && r <= 10)) return;
      x.rpe = r;
      send("sess-rpe", { sid: id, rpe: r });
      render();
    },
    "act-new": () => { flushBody(); S.actForm = { k: bodySports().length === 1 ? bodySports()[0].k : null, min: "", rpe: null, day: ymd(new Date()) }; render(); },
    "af-sport": (v) => { afFlush(); if (S.actForm && (sportOf(v) || v === "other")) { S.actForm.k = v; render(); } },
    "af-all": () => { afFlush(); if (S.actForm) { S.actForm.all = true; render(); } },
    "af-rpe": (v) => { afFlush(); const r = +v; if (S.actForm && r >= 1 && r <= 10) { S.actForm.rpe = r; render(); } },
    "af-save": () => { if (S.actForm) afSave(); },
    "af-cancel": () => { S.actForm = null; render(); },
    "act-del": (v) => arm("act" + v, () => { S.body.acts = (S.body.acts || []).filter((a) => a.id !== v); saveBody(); render(); }),
    depth: (v) => {   // "progress:full", "body:short": how much each tab shows
      const [t, d] = String(v).split(":");
      if (!["progress", "body"].includes(t) || !["short", "full"].includes(d) || S.depth[t] === d) return;
      flushBody();
      S.depth[t] = d;
      send("set", { k: t === "body" ? "depthBody" : "depthProgress", v: d });
      render();
    },
    "pick-goal": () => { S.groups = new Set(muscleInsights().next); S.muscle = "all"; S.detailId = null; S.tab = "train"; S.trainView = "list"; render(); },
    "build-next": (v) => {
      const s = S.history.sessions.find((x) => x.id === v);
      const f = s && s.ai && s.ai.focus_next.find((x) => s.ai.next.groups.includes(x.group));
      if (f) S.builder.intensity = f.intensity === "light" ? "easy" : f.intensity;
      openBuilder(s && s.ai ? s.ai.next.groups : []);
    },
    aisettings: () => window.__aiOpen(),
    settings: () => openSettings(),
    "usage-yes": () => { send("usage-consent", { on: "1" }); S.usageAsk = false; render(); HG.toast("Thank you! Change it any time in Settings."); },
    "usage-no": () => { send("usage-consent", { on: "0" }); S.usageAsk = false; render(); HG.toast("No problem. Nothing is shared."); },
    "upd-now": (v, t) => updNow(t),
    "upd-later": () => updLater(),
    "upd-close": () => { const uo = $("#upd"); if (uo) uo.remove(); },
    accept: () => {
      S.consent = true;
      S.acceptedAt = new Date().toISOString();
      send("accept", { version: CFG.disclaimerVersion });
      render();
      showUpdateSheet();
    },
    disclaimer: () => { S.showDisclaimer = true; render(); },
    "close-disclaimer": () => { S.showDisclaimer = false; render(); },
    tab: (v) => { flushBody(); S.showDisclaimer = false; S.detailId = null; S.tab = v; S.armed = null; render(); },
    plate: (v) => { S.groups.has(v) ? S.groups.delete(v) : S.groups.add(v); S.muscle = "all"; render(); },
    "plates-clear": () => { S.groups.clear(); S.muscle = "all"; render(); },
    browse: () => { if (S.groups.size) { S.trainView = "list"; S.q = ""; render(); } },
    home: () => { S.trainView = "home"; render(); },
    filter: (v) => { const i = v.indexOf("|"); S[v.slice(0, i)] = v.slice(i + 1); render(); },
    open: (v) => { S.detailList = galleryIds(v); S.detailId = v; render(); },
    gal: (v) => galleryGo(v),
    "gal-step": (v) => { const g = galleryState(); if (g.ids.length > 1) galleryGo(g.ids[(g.i + Number(v) + g.ids.length) % g.ids.length]); },
    preview: (v) => openPreview(v),
    "pv-close": () => closePreview(),
    "pv-open": (v) => { closePreview(); S.detailList = galleryIds(v); S.detailId = v; render(); },
    "add-ex": () => addExercises(),
    "go-muscles": () => { S.tab = "train"; S.detailId = null; S.trainView = "home"; render(); },
    "plan-start-add": () => {
      const go = () => { startPlan(); addExercises(); };
      return S.session && S.session.entries.length ? arm("plan-start-add", go) : go();
    },
    "close-detail": () => { S.detailId = null; S.detailList = null; render(); },
    add: (v) => {
      if (inSession(v)) {
        const s = S.session;
        const i = s.entries.findIndex((x) => x.id === v);
        if (s.entries[i].sets.some((x) => x.done)) return toast("Already has logged sets. Remove it from the Workout tab.");
        s.entries.splice(i, 1);
        saveDraft();
        toast("Removed from workout");
      } else {
        addToSession(v);
        toast("Added to workout");
      }
      render();
    },
    "add-set": (v) => {
      const en = S.session.entries[+v];
      const prev = en.sets[en.sets.length - 1];
      en.sets.push({ w: prev ? prev.w : null, r: prev ? prev.r : null, done: false });
      saveDraft();
      render();
    },
    "rm-set": (v) => {
      const [ei, si] = ij(v);
      const en = S.session.entries[ei];
      en.sets.splice(si, 1);
      if (!en.sets.length) en.sets.push({ w: null, r: null, done: false });
      saveDraft();
      render();
    },
    "show-open": () => openShow(),
    "show-close": () => closeShow(),
    "show-ai": () => { capAiAt = 0; aiCaption("tap"); },
    "show-log": () => {
      const tg = showTarget();
      if (!tg) return;
      const set = tg.en.sets[tg.si];
      if (!set.done && !(set.r > 0)) return;
      A.done(`${tg.ei}:${tg.si}`);   // logging moves the current set on; undoing stays on it
      updateShow();
    },
    "show-pv": (v) => openPreview(v),   // the same 10-second preview as on the workout screen, over the show
    "show-pane": () => { S.showPane = S.showPane === "plan" ? "lift" : "plan"; updateShow(); },
    "show-pick": (v) => {
      const [ei, si] = v.split(":").map(Number);
      const en = S.session.entries[ei];
      if (!en) return;
      const s2 = si >= 0 ? si : Math.max(0, en.sets.findIndex((x) => !x.done));
      setCur(ei, s2 < 0 ? en.sets.length - 1 : s2);
      if (en.completed) { en.completed = false; en.active = true; delete en.doneAt; }
      S.focusId = en.id;
      showEdited();
    },
    "show-addset": (v) => {
      const en = S.session.entries[+v];
      const prev = en.sets[en.sets.length - 1];
      en.sets.push({ w: prev ? prev.w : null, r: prev ? prev.r : null, done: false });
      if (en.completed) { en.completed = false; en.active = true; delete en.doneAt; }
      setCur(+v, en.sets.length - 1);
      S.focusId = en.id;
      showEdited();
    },
    "show-nav": (v) => {
      const tg = showTarget();
      if (!tg) return;
      const flat = [];
      S.session.entries.forEach((en, ei) => { if (!en.completed || ei === tg.ei) en.sets.forEach((_, si) => flat.push([ei, si])); });
      const i = flat.findIndex(([a, b]) => a === tg.ei && b === tg.si);
      const nx = flat[(i + Number(v) + flat.length) % flat.length];
      if (nx) { setCur(nx[0], nx[1]); saveDraft(); edKey = ""; updateShow(); }
    },
    "show-step": (v) => {
      const tg = showTarget();
      if (!tg) return;
      const [k, d] = v.split(":");
      const set = tg.en.sets[tg.si];
      if (k === "w") set.w = Math.max(0, Math.round(((set.w || 0) + Number(d) * STEP()) * 100) / 100) || null;
      else set.r = Math.max(0, (set.r || 0) + Number(d)) || null;
      showEdited();
    },
    done: (v) => {
      const [ei, si] = ij(v);
      const en = S.session.entries[ei];
      const set = en.sets[si];
      if (!set.done && !(set.r > 0)) return toast("Enter reps first.", true);
      set.done = !set.done;
      if (set.done) {
        set.t = Date.now();
        en.startedAt = en.startedAt || set.t;
        S.focusId = en.id;
        advanceCur(ei);
        startRest(en.rest, en.between ? shortActivity(en.between) : "");
      } else setCur(ei, si);
      saveDraft();
      render();
    },
    "rm-entry": (v) => arm("rm" + v, () => { S.session.entries.splice(+v, 1); saveDraft(); render(); }),
    "up-next": (v) => {
      const ei = +v;
      const en = S.session.entries[ei];
      moveEntry(ei, upNextIndex(ei));
      S.focusId = en.id;
      saveDraft();
      render();
      setTimeout(scrollToFocus, 30);
      toast(`${en.name} is up next`);
    },
    complete: (v) => completeEntry(+v),
    review: (v) => { S.reviewIds.has(v) ? S.reviewIds.delete(v) : S.reviewIds.add(v); render(); },
    reopen: (v) => {
      const en = S.session.entries[+v];
      en.completed = false;
      en.active = true;
      delete en.doneAt;
      S.reviewIds.delete(en.id);
      S.focusId = en.id;
      saveDraft();
      render();
    },
    finish: () => arm("finish", finish),
    discard: () => arm("discard", () => {
      S.session = null;
      clearTimeout(draftT);
      send("draft", { session: null });
      S.rest.end = 0;
      restNotify();
      render();
      toast("Workout discarded");
    }),
    "rest-add": () => {
      const base = Math.max(S.rest.end, Date.now());
      S.rest = { end: base + 30000, total: Math.max(S.rest.total, Math.ceil((base + 30000 - Date.now()) / 1000)), beeped: false, label: S.rest.label || "" };
      restNotify();
      tick();
    },
    "rest-skip": () => { S.rest.end = 0; restNotify(); tick(); },
    sync: () => {
      if (S.sync) return;
      S.sync = { phase: "Starting download", done: 0, total: 0 };
      send("sync", {});
      render();
    },
    sess: (v) => { S.openSession = S.openSession === v ? null : v; render(); },
    "hist-view": (v) => { S.histView = v; render(); },
    "cal-day": (v) => { S.cal.sel = S.cal.sel === v ? null : v; render(); },
    "cal-prev": () => { const d = new Date(S.cal.y, S.cal.m - 1, 1); S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: null }; render(); },
    "cal-next": () => { const d = new Date(S.cal.y, S.cal.m + 1, 1); S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: null }; render(); },
    "build-next-h": () => buildNextNow(),
    last: (v) => { focusDay(v); S.detailId = null; S.showDisclaimer = false; S.tab = "history"; render(); },
    "st-mode": (v) => {
      const [id, mode] = v.split("|");
      S.stravaMode[id] = mode;
      const s = S.history.sessions.find((x) => x.id === id);
      if (s && !(s.strava && s.strava[mode]) && S.ai.hasKey) stravaPost(id, mode);
      else render();
    },
    "st-gen": (v) => stravaPost(v, S.stravaMode[v] || S.ai.stravaMode),
    "pc-pick": (v) => { const [sid, src] = v.split("|"); send("photo", { sid, src: src || "library" }); },
    "pc-close": () => closeCard(),
    "pc-layout": (v) => { PC.layout = v; drawCard(); pcChips(); },
    "pc-theme": (v) => { PC.theme = v; if (v === "sky") { const s = S.history.sessions.find((x) => x.id === PC.sid); if (s) loadSky(s); } skyLine(); drawCard(); pcChips(); },
    "sky-retry": () => { const s = S.history.sessions.find((x) => x.id === PC.sid); if (s) { delete s.sky; loadSky(s); } },
    "ach-open": (v) => openCard(v, null, "ach"),
    "fact-next": () => pickFact(PC.fi + 1),
    "pc-qr": () => { PC.qr = !PC.qr; const b = $(".pc-qr"); if (b) { b.setAttribute("aria-pressed", String(PC.qr)); b.textContent = `▦ QR code to the app: ${PC.qr ? "on" : "off"}`; } drawCard(); },
    "fact-toggle": () => { PC.factOn = !PC.factOn; factBox(); drawCard(); },
    "fact-retry": () => { const s = S.history.sessions.find((x) => x.id === PC.sid); if (s) loadFacts(s); },
    "pc-fmt": (v) => { PC.fmt = v; drawCard(); pcChips(); },
    "pc-joke": () => { PC.ji = (PC.ji + 1) % PC.jokes.length; const inp = $("#pc-cap"); if (inp) inp.value = PC.jokes[PC.ji]; PC.cap = PC.jokes[PC.ji]; drawCard(); },
    "pc-save": (v) => { const b64 = cardData(); if (b64) send("photo-save", { b64, share: v === "share" }); },
    "pc-again": (v) => send("photo", { sid: PC.sid, src: v || "library" }),
    "st-copy": (v) => {
      const [id, what] = v.split("|");
      const s = S.history.sessions.find((x) => x.id === id);
      if (!s) return;
      const mode = S.stravaMode[id] || S.ai.stravaMode;
      const post = (s.strava && s.strava[mode]) || stravaTemplate(s);
      const text = what === "title" ? post.title : what === "description" ? post.description : `${post.title}\n\n${post.description}`;
      send("copy", { text, label: what === "title" ? "Title" : what === "description" ? "Description" : "Title and description" });
    },
    "del-sess": (v) => arm("del" + v, () => {
      S.history.sessions = S.history.sessions.filter((x) => x.id !== v);
      send("delete", { id: v });
      render();
      toast("Workout deleted");
    }),
    "clock-reset": () => arm("clock", () => { if (!S.session) return; S.session.start = new Date().toISOString(); saveDraft(); render(); toast("Clock restarted: 0:00"); }),
    "clock-now": () => { if (!S.session) return; S.session.start = new Date().toISOString(); saveDraft(); render(); toast("Clock started. Go!"); },
    "tpl-save-cur": () => { if (S.session && S.session.entries.length) tplSheet("save", { from: "cur", name: tplDefaultName(S.session.entries, S.session.title) }); },
    "tpl-save-sess": (v) => { const x = S.history.sessions.find((y) => y.id === v); if (x) tplSheet("save", { from: "sess", sid: v, name: tplDefaultName(x.entries, x.title) }); },
    "tpl-edit": (v) => { if (tplById(v)) tplSheet("edit", { id: v }); },
    "tsh-cancel": () => closeTplSheet(),
    "tsh-ok": () => {
      const m = S.tsheet;
      if (!m) return;
      const name = ($("#tsh-name").value || "").trim().slice(0, 40) || "My workout";
      if (m.mode === "edit") { const t = tplById(m.id); if (t) t.name = name; saveTemplates(); closeTplSheet(); render(); return toast("Saved"); }
      const src = m.from === "cur" ? S.session : S.history.sessions.find((x) => x.id === m.sid);
      if (!src) return closeTplSheet();
      const t = { id: uid(), name, created: new Date().toISOString(), entries: tplEntries(src.entries) };
      S.templates.push(t);
      saveTemplates();
      if (m.from === "cur") { S.session.templateId = t.id; saveDraft(); }
      else { src.templateId = t.id; send("sess-template", { sid: src.id, tid: t.id }); }
      closeTplSheet();
      render();
      toast(`★ Saved “${name}”. Find it on the Train tab.`);
    },
    "tsh-del": () => {
      const m = S.tsheet;
      if (!m) return;
      const b = $("#tsh-del");
      if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "Tap again to delete"; return; }
      const t = tplById(m.id);
      S.templates = S.templates.filter((x) => x.id !== m.id);
      saveTemplates();
      closeTplSheet();
      render();
      toast(`Deleted “${t ? t.name : "workout"}”. Your past sessions stay in History.`);
    },
    "tpl-update": () => {
      const t = S.session && tplById(S.session.templateId);
      if (!t) return;
      t.entries = tplEntries(S.session.entries);
      saveTemplates();
      toast(`★ “${t.name}” updated`);
    },
    "tpl-start": (v) => {
      const t = tplById(v);
      if (!t) return;
      if (S.session && S.session.entries.length) return toast("Finish or discard the current workout first.", true);
      // last time's weights and reps for each exercise, else what was saved
      const lastSets = (id) => { const x = sessionsDesc().find((y) => y.entries.some((en) => en.id === id)); return x ? x.entries.find((en) => en.id === id).sets : null; };
      const groups = tplGroups(t).map((g) => g.key);
      S.session = {
        id: uid(), start: new Date().toISOString(), groups, title: t.name, templateId: t.id,
        entries: t.entries.map((en) => {
          const prev = lastSets(en.id);
          return { id: en.id, name: en.name, rest: en.rest, between: en.between || "", note: en.note,
            sets: en.sets.map((x, i) => { const pv = prev && (prev[i] || prev[prev.length - 1]); return { w: pv ? pv.w : x.w, r: pv ? pv.r : x.r, done: false }; }) };
        }),
      };
      saveDraft();
      S.tab = "workout";
      render();
      toast(`${t.name}: let's go! The clock starts now.`);
    },
    repeat: (v) => {
      if (S.session && S.session.entries.length) return toast("Finish or discard the current workout first.", true);
      const src = S.history.sessions.find((x) => x.id === v);
      if (!src) return;
      S.session = {
        id: uid(), start: new Date().toISOString(), groups: [...(src.groups || [])],
        entries: src.entries.map((en) => ({ id: en.id, name: en.name, sets: en.sets.map((x) => ({ w: x.w, r: x.r, done: false })) })),
      };
      saveDraft();
      S.tab = "workout";
      render();
    },
    export: () => send("export", {}),
    club: () => send("open", { url: CLUB_URL }),
    frame: (v) => {
      const st = $(".stage");
      if (st) st.dataset.frame = v;
      document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    },
  };

  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-a]");
    if (!t || t.disabled) return;
    const fn = A[t.dataset.a];
    if (fn) { ev.preventDefault(); fn(t.dataset.v, t); }
  });

  document.addEventListener("change", (ev) => {   // Body tab fields save when you leave them
    const t = ev.target, k = t.dataset && t.dataset.bf;
    if (!k) return;
    if (!bodySet(k, t.value) && BF[k]) { const v = bodyP()[k]; t.value = v == null ? "" : v; }
  });
  document.addEventListener("input", (ev) => {
    const t = ev.target;
    const k = t.dataset && t.dataset.in;
    if (!k) return;
    if (k === "b-note") { S.builder.note = t.value.slice(0, 300); return; }
    if (k === "q") {
      S.q = t.value;
      const r = $("#results");
      if (r) { r.innerHTML = resultsHTML(); observeThumbs(); }
      return;
    }
    const en = S.session && S.session.entries[+t.dataset.ei];
    const set = en && en.sets[+t.dataset.si];
    if (!set) return;
    const n = num(t.value);
    set[k] = k === "r" ? (n == null ? null : Math.round(n)) : n;
    if (!set.done) setCur(+t.dataset.ei, +t.dataset.si);
    if (set.done) updateWStats();
    saveDraft();
  });

  // ------------------------------------------------ bridge for Scriptable
  window.HG = {
    drain() { const o = S.outbox; S.outbox = []; return JSON.stringify(o); },
    photo(p) { openCard(p.sid, p.b64); },
    facts(p) { gotFacts(p); },
    sky(p) { gotSky(p); },
    onImages(id, arr) { S.pending.delete(id); if (arr && arr.length) { S.imgs[id] = arr; paintImages(id); } },
    onSync(p) {
      S.sync = p;
      const el = $("#sync");
      if (el) el.outerHTML = syncProgress();
      else if (S.tab === "train" && !S.detailId) render();
    },
    onLibrary(lib, meta) {
      setLib(lib);
      S.meta = meta;
      S.sync = null;
      S.imgs = {};
      S.pending.clear();
      render();
      toast(`Library ready: ${lib.length} exercises${meta && meta.failed ? `. ${meta.failed} photos failed, tap Update library to retry.` : ""}`, !!(meta && meta.failed));
    },
    onHistory() {
      // Saves are echoed back; the in-app copy is already the newest, so just refresh the view.
      if (S.tab === "history" && !S.detailId) render();
    },
    onError(msg) { S.sync = null; render(); toast(msg, true); },
    onAI(rid, out) {
      const done = aiWaiting[rid];
      delete aiWaiting[rid];
      out = out || {};
      if (out.needKey) {
        S.ai.hasKey = false;
        toast("Add a Claude or OpenAI key in AI settings to use the AI coach.", true);
      } else if (out.error) toast(`AI coach: ${out.error}`, true);
      if (done) done(out.data ? Object.assign(out.data, { _by: out.by }) : null);
    },
    onSettings(st) {   // fresh Settings state from the Scriptable side
      SET = st;
      CFG.rest = st.cfg.restSeconds;
      CFG.silentBeep = st.settings.silentBeep === true;
      S.ai.stravaMode = st.settings.stravaMode;
      renderCfg();
    },
    onUsageTest(ok, msg) {   // Settings › Privacy › Send test: PostHog's answer
      const um = document.getElementById("usagemsg"), b = document.querySelector('#cfgsheet [data-act="usage-test"]');
      if (um) um.textContent = (ok ? "✓ " : "✗ ") + msg; if (b) b.disabled = false;
    },
    onUpdateCheck(msg, available) {
      const um = document.getElementById("updmsg"), b = document.querySelector('#cfgsheet [data-act="updcheck"]');
      if (um) um.textContent = msg; if (b) b.disabled = false;
      if (available) closeSettings();
    },
    showUpdate(u) {
      if (!u || !u.latest) return;
      S.update = u;
      showUpdateSheet(); // waits for the disclaimer to be accepted on a first launch
    },
    onUpdateDone(ok, res) {
      const ov = $("#upd");
      if (!ov) return;
      const btn = ov.querySelector(".updgo");
      const msg = ov.querySelector(".updmsg");
      const later = ov.querySelector(".updlater");
      if (ok) {
        S.update = null;
        ov.querySelector(".updtag").textContent = `Updated to ${res}`;
        msg.innerHTML = "<b>✓ Done.</b> Close the app and open it again to start using the new version.";
        btn.disabled = false;
        btn.textContent = "Got it";
        btn.dataset.a = "upd-close";
      } else {
        msg.textContent = res || "Update failed";
        btn.disabled = false;
        btn.textContent = "Try again";
        later.hidden = false;
      }
    },
    onStartLog(txt) { startLogText = txt || "Nothing logged yet."; renderCfg(); },
    toast(msg, isError) { toast(msg, isError); },
  };

  setLib(BOOT.lib);
  if (S.session && S.session.entries && S.session.entries.length) {
    S.tab = "workout";
    setTimeout(() => toast("Unfinished workout restored"), 300);
  } else S.session = null;
  render();
  layoutBand();
  window.addEventListener("resize", layoutBand);
  setInterval(tick, 250);
}

// ---------------------------------------------------------------- styles
const CSS = `
#aisheet{--ai-paper:var(--bg);--ai-sheet:var(--surface);--ai-rule:var(--line);--ai-ink:var(--ink);--ai-muted:var(--muted);--ai-signal:var(--accent);--ai-wash:color-mix(in srgb,var(--ai-signal) 14%,transparent);--ai-danger:#d93636;
  position:fixed;inset:0;z-index:60;background:var(--ai-paper);color:var(--ai-ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;font:15px/1.4 -apple-system,system-ui,sans-serif;text-align:left}
#aisheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#aisheet *{box-sizing:border-box}
#aisheet button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation}
#aisheet .sh-head{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + var(--sat)) 16px 10px;background:var(--ai-paper);border-bottom:1px solid var(--ai-rule)}
#aisheet .sh-head h2{margin:0;font-size:22px;font-weight:700}
#aisheet .sh-body{padding:4px 16px calc(28px + var(--sab));max-width:680px;margin:0 auto}
#aisheet .link{color:var(--ai-signal);font-weight:600;font-size:17px;padding:8px 0 8px 12px}
#aisheet .hint{font-size:14px;color:var(--ai-muted);margin:12px 0 0}
#aisheet .muted{color:var(--ai-muted)} #aisheet .small{font-size:13px} #aisheet .pad{padding:4px 0 8px;margin:0}
#aisheet .note{font-size:12.5px;color:var(--ai-muted);margin:6px 0 0}
#aisheet .sec{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ai-muted);margin:24px 0 8px}
#aisheet .sm{font-size:14px;font-weight:600;padding:8px 12px;border-radius:9px;border:1px solid var(--ai-rule);background:var(--ai-sheet);color:var(--ai-ink)}
#aisheet .sm.primary{background:var(--ai-signal);border-color:var(--ai-signal);color:#fff}
#aisheet .srow{display:flex;align-items:center;gap:12px;background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:12px 14px;margin:8px 0}
#aisheet .grow{flex:1;min-width:0} #aisheet .grow b{display:block;font-weight:600} #aisheet .grow small{display:block;font-size:13px;margin-top:2px}
#aisheet .switch{flex:none;width:51px;height:31px;border-radius:16px;background:var(--ai-rule);position:relative;transition:background .2s}
#aisheet .switch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
#aisheet .switch.on{background:var(--ai-signal)} #aisheet .switch.on::after{transform:translateX(20px)}
#aisheet .aicard,#aisheet .ucard{background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:14px;margin:14px 0}
#aisheet .aicard.active{border-color:var(--ai-signal);box-shadow:0 0 0 1px var(--ai-signal)}
#aisheet .aic-h{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px}
#aisheet .aic-row{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px}
#aisheet .aic-row.lbl,#aisheet .aic-row .lbl{font-weight:600}
#aisheet code{font:13px ui-monospace,Menlo,monospace;background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:6px;padding:2px 6px}
#aisheet .aic-btns{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
#aisheet .sm[disabled]{opacity:.5}
#aisheet .modelsel{display:block;width:100%;margin-top:6px;font:16px -apple-system,system-ui,sans-serif;color:var(--ai-ink);background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:9px;padding:9px 10px}
#aisheet .danger{color:var(--ai-danger)} #aisheet .danger.armed{background:var(--ai-danger);color:#fff;border-color:var(--ai-danger)}
#aisheet .ustat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}
#aisheet .ustat div{background:var(--ai-paper);border-radius:10px;padding:8px 10px}
#aisheet .ustat b{display:block;font-size:20px;font-weight:700}
#aisheet .ustat small{color:var(--ai-muted);font-size:12px}
#aisheet .ubars{display:flex;align-items:flex-end;gap:3px;height:56px;margin-top:10px}
#aisheet .ubars span{flex:1;background:var(--ai-signal);border-radius:3px 3px 0 0;min-height:2px}
#aisheet .ubars span.zero{background:var(--ai-rule)}
#aisheet .ubars-l{display:flex;justify-content:space-between;font-size:11.5px;color:var(--ai-muted);margin-top:4px}
#aisheet .utab{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}
#aisheet .utab th{text-align:left;font-weight:600;color:var(--ai-muted);padding:4px 4px 4px 0;border-bottom:1px solid var(--ai-rule)}
#aisheet .utab td{padding:6px 4px 6px 0;border-bottom:1px solid var(--ai-rule);word-break:break-word}
#aisheet .utab th:not(:first-child),#aisheet .utab td:not(:first-child){text-align:right;white-space:nowrap}
#aitoast{position:fixed;left:50%;bottom:calc(24px + var(--sab));z-index:61;transform:translate(-50%,20px);opacity:0;visibility:hidden;max-width:calc(90 * var(--pvw));padding:10px 16px;border-radius:18px;background:var(--ink);color:var(--bg);font:14px/1.35 -apple-system,system-ui,sans-serif;text-align:center;pointer-events:none;transition:transform .25s,opacity .25s,visibility 0s linear .25s}
#aitoast.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .25s,opacity .25s}
.badge-ai{display:inline-block;font-size:12px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);border-radius:6px;padding:2px 8px}
.badge-ex{display:inline-block;font-size:12px;font-weight:600;color:var(--muted);border:1px dashed var(--muted);border-radius:6px;padding:1px 8px}
.st-post{margin-top:8px}
:root{
  --ts:1; --serif: ui-serif, "New York", Georgia, serif; --sans: -apple-system, system-ui, "Helvetica Neue", sans-serif;
  --condensed:"Avenir Next Condensed","AvenirNextCondensed-Bold","Arial Narrow",system-ui,sans-serif;
  --display:var(--condensed); --body:var(--sans);
  --accent-ink:#FFFFFF;
  --p-red:#C8102E;--p-blue:#1F4E9E;--p-yellow:#F2B705;--p-green:#2E8B3E;--p-white:#F4F4F1;--p-steel:#7B8794;
  --thumb:64px; --expad:10px 12px; --entrypad:12px 14px 4px;
}
html[data-font=serif]{--display:var(--serif)}
${PALETTE_CSS}
:root{--bg:var(--paper);--surface:var(--sheet);--line:var(--rule);--accent:var(--signal)}
body.d-compact{--thumb:48px;--expad:7px 12px}
body.d-tiny{--thumb:0px;--expad:8px 12px}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--ink);font:calc(16px * var(--ts))/1.45 var(--body);-webkit-text-size-adjust:100%}
body{padding:var(--band,var(--sat)) 0 calc(150px + var(--sab))}
body::before{content:"";position:fixed;inset:0 0 auto;height:var(--band,var(--sat));background:var(--bg);z-index:10}
#sat{position:fixed;top:0;left:0;width:1px;height:var(--sat);visibility:hidden;pointer-events:none}
#last{position:fixed;z-index:12;left:50%;top:var(--pill-top,5px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  height:34px;max-width:var(--pill-max,calc(calc(100 * var(--pvw)) - 24px));padding:0 12px;border-radius:12px;background:var(--surface);border:1px solid var(--line);
  font:500 calc(11.5px * var(--ts))/1.1 var(--body);color:var(--muted);white-space:nowrap;overflow:hidden}
#last[hidden]{display:none}
#last .last-1,#last .last-2{display:flex;align-items:center;gap:5px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#last .last-1{color:var(--ink);font-weight:600}
#last .last-k{font-weight:800;color:var(--accent);text-transform:uppercase;font-size:calc(9.5px * var(--ts));letter-spacing:.06em}
#last .dots{gap:3px;flex:none}#last .dot{width:7px;height:7px}
.hbtn{flex:none;background:var(--accent);color:var(--accent-ink);font:700 calc(15px * var(--ts))/1 var(--body);padding:9px 14px;border-radius:999px;white-space:nowrap;text-align:center}
.hbtn:disabled{opacity:.4}
.hbtn.armed{background:var(--ink);color:var(--bg)!important;text-decoration:none}
#app{max-width:640px;margin:0 auto;padding:0 16px 32px}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
h2{font:700 calc(20px * var(--ts))/1.2 var(--display);margin:22px 0 8px}
p{margin:0 0 10px}
.muted{color:var(--muted)}.small{font-size:calc(14px * var(--ts))}
.hero{font:800 calc(46px * var(--ts))/.95 var(--display);margin:14px 0 8px;letter-spacing:-.01em}
.brand{display:flex;align-items:center;gap:8px;min-height:56px;padding:6px 0 8px;border-bottom:1px solid var(--line)}
.brand-mark svg{display:block;width:30px;height:30px;border-radius:8px;background:#0E1116;box-shadow:inset 0 0 0 1px rgba(246,247,249,.14)}
.brand-name .x{color:var(--brand-f)}
.idleMark{display:block;width:76px;height:76px;margin:0 auto 14px;border-radius:18px;background:#0E1116}
.brand-name{font:800 calc(19px * var(--ts))/1 var(--display);margin-right:auto;letter-spacing:-.01em}
.club{font-size:calc(13px * var(--ts));color:var(--muted);padding:8px 0 8px 8px;min-width:0;text-align:right;line-height:1.2}
.club b{white-space:nowrap}
.club b{color:var(--ink);font-weight:700}
.club span{color:var(--accent);font-weight:700}
.title{font:800 calc(32px * var(--ts))/1.02 var(--display);margin:6px 0 12px;letter-spacing:-.01em}
.lead{color:var(--muted);margin-bottom:16px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;position:sticky;top:var(--band,var(--sat));background:var(--bg);z-index:5}
.bar .title{margin:10px 0}
.back{display:inline-flex;align-items:center;gap:2px;font:600 calc(15px * var(--ts))/1 var(--body);color:var(--ink);background:var(--surface);border:1px solid var(--line);
  padding:8px 13px 8px 10px;border-radius:999px;white-space:nowrap}
.bar .back:first-child{margin-right:auto}
.add-hint{font-size:calc(14px * var(--ts));background:var(--surface);border-left:3px solid var(--accent);border-radius:8px;padding:8px 10px;margin:0 0 10px}
.pv-btn{flex:none;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.pv-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.entry-head{align-items:center}.entry-head .entry-name{flex:1;text-align:left}
.wbar{flex-wrap:wrap;row-gap:6px;padding-bottom:8px;box-shadow:0 1px 0 var(--line)}
.wbar .title{font-size:calc(26px * var(--ts));flex:1;min-width:0}
.wstats{flex-basis:100%;display:grid;grid-template-columns:1.25fr 1.35fr 0.8fr 0.9fr 0.9fr;gap:6px}
.ws{background:var(--surface);border-radius:10px;padding:6px 4px 5px;text-align:center;min-width:0}
.ws b{display:block;font:800 calc(19px * var(--ts))/1.05 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ws span{display:block;font-size:calc(10.5px * var(--ts));color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-top:2px;white-space:nowrap}
.ws-time b{color:var(--accent)}
.mbar{grid-column:1/-1;display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;column-gap:8px;row-gap:3px;width:100%;padding:6px 10px;border-radius:12px;background:var(--surface);text-align:left}
.mb-e{font-size:20px;line-height:1}
.mb-track{height:10px;border-radius:5px;background:var(--bg);overflow:hidden;box-shadow:inset 0 0 0 1px var(--line)}
.mb-track i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#ffcc00));transition:width .8s cubic-bezier(.2,.8,.2,1)}
.mb-x svg{width:18px;height:18px;fill:none;stroke:var(--muted);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block}
.mb-t{grid-column:1/-1;font-size:calc(12.5px * var(--ts));color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.show-open{overflow:hidden}
#show{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:calc(var(--band,44px) + 6px) 18px calc(18px + var(--sab));
  background:radial-gradient(120% 70% at 50% 0%,#3a0d14 0%,#121417 55%,#0b0c0e 100%);color:#fff;overflow:hidden}
.sh-top{display:flex;align-items:center;justify-content:space-between}
.sh-x{width:40px;height:40px;border-radius:20px;background:rgba(255,255,255,.12);display:grid;place-items:center}
.sh-x svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sh-live{display:flex;align-items:center;gap:6px;font:800 13px/1 var(--body);letter-spacing:.12em;color:#ff5a6e}
.sh-live i{width:9px;height:9px;border-radius:5px;background:#ff2d48;animation:shblink 1.2s steps(2) infinite}
@keyframes shblink{50%{opacity:.2}}
.sh-clock{font:800 26px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-stage{position:relative;flex:1;min-height:150px;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.09));overflow:hidden}
.sh-scale{position:absolute;left:10px;top:12%;bottom:16%;display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:rgba(255,255,255,.35);border-left:2px dashed rgba(255,255,255,.15);padding-left:6px}
.sh-target{position:absolute;left:50%;bottom:calc(16% + var(--p,0) * 52%);transform:translateX(-50%);transition:bottom 1.2s cubic-bezier(.2,.9,.2,1.1);text-align:center}
.sh-target span{display:block;font-size:min(calc(30 * var(--pvw)),130px);line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55));animation:shbob 2.4s ease-in-out infinite}
@keyframes shbob{50%{transform:translateY(-6px) rotate(-2deg)}}
.sh-shadow{display:block;margin:6px auto 0;width:60%;height:10px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(4px)}
.sh-lifter{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);font-size:44px}
.sh-lift.won .sh-target{animation:shfly 1.1s ease-in forwards}
@keyframes shfly{0%{transform:translateX(-50%) scale(1)}40%{transform:translateX(-50%) scale(1.25)}100%{transform:translate(-50%,-160%) scale(.6);opacity:0}}
.sh-burst{position:absolute;inset:0;pointer-events:none}
.sh-burst span{position:absolute;top:-10%;font-size:28px;animation:shfall 2.6s ease-in forwards}
@keyframes shfall{to{transform:translateY(calc(120 * var(--pvh))) rotate(var(--r));opacity:.2}}
.sh-win{position:absolute;left:50%;top:18%;transform:translateX(-50%);white-space:nowrap;padding:10px 16px;border-radius:14px;background:#ffcc00;color:#14181c;font:800 22px/1 var(--display);box-shadow:0 10px 30px rgba(0,0,0,.4);animation:shpop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes shpop{from{transform:translateX(-50%) scale(.3)}}
.sh-bar{position:relative;height:22px;border-radius:11px;background:rgba(255,255,255,.12);overflow:hidden}
.sh-bar i{position:absolute;inset:0 auto 0 0;border-radius:11px;background:linear-gradient(90deg,#ff2d48,#ffcc00);transition:width 1.2s cubic-bezier(.2,.9,.2,1)}
.sh-bar span{position:absolute;inset:0;display:grid;place-items:center;font:800 13px/1 var(--body);text-shadow:0 1px 2px rgba(0,0,0,.6);white-space:nowrap;overflow:hidden;padding:0 8px}
.sh-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.sh-stats div{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 4px;text-align:center}
.sh-stats b{display:block;font:800 24px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-stats span{display:block;margin-top:3px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.sh-shelf{position:absolute;left:10px;right:10px;bottom:8px;display:flex;justify-content:flex-end;gap:4px;font-size:18px;opacity:.9}
.sh-lbl,.sh-none{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);margin-right:4px}
.sh-capwrap{display:flex;align-items:center;gap:8px}
.sh-cap{flex:1;margin:0;min-height:40px;font:700 16px/1.25 var(--body);color:#fff}
.sh-cap.in{animation:shcap .5s ease}
@keyframes shcap{from{opacity:0;transform:translateY(6px)}}
.sh-ai{display:inline-block;margin-right:6px;padding:2px 6px;border-radius:6px;background:rgba(255,204,0,.2);color:#ffcc00;font-size:11px;vertical-align:2px}
.sh-ai-btn{flex:none;width:44px;height:44px;padding:0;border-radius:22px;background:rgba(255,255,255,.12);display:grid;place-items:center;align-self:center}
.sh-ai-btn svg{width:24px;height:24px;fill:#ffd23f;display:block}
.sh-ai-btn.busy svg{animation:aispin 1s linear infinite}
@keyframes aispin{to{transform:rotate(360deg)}}
.sh-rest{display:block;font:700 13px/1.1 var(--body);color:#ffcc00;min-height:13px}
.sh-log{display:flex;flex-direction:column;align-items:center;gap:3px;padding:11px;border-radius:14px;background:#2e8b3e;color:#fff;text-align:center;width:100%}
.sh-log.undo{background:rgba(255,255,255,.14)}
.sh-restbar{position:relative;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 14px;border-radius:14px;background:#1f2a44;overflow:hidden;flex:none}
.sh-restbar[hidden]{display:none}
.sh-rb-fill{position:absolute;inset:0 auto 0 0;width:calc(var(--p,1) * 100%);background:linear-gradient(90deg,#2b5bd7,#4f8cff);transition:width .3s linear}
.sh-rb-l{position:relative;flex:1;min-width:0;display:flex;flex-direction:column}
.sh-rb-l b{font:800 30px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-rb-l span{font-size:12.5px;color:rgba(255,255,255,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-restbar button{position:relative;flex:none;padding:9px 12px;border-radius:999px;background:rgba(0,0,0,.35);color:#fff;font:700 14px/1 var(--body)}
.sh-restbar.go{background:#1f8a3c;animation:shgo .6s ease 3}
.sh-restbar.go .sh-rb-fill{display:none}
@keyframes shgo{50%{transform:scale(1.03);box-shadow:0 0 24px 4px rgba(46,200,90,.7)}}
#show.resting .sh-stage{box-shadow:inset 0 0 0 2px #4f8cff}
#show.flash::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 6px #2ec85a,inset 0 0 80px rgba(46,200,90,.55);animation:shflash 1.6s ease forwards}
@keyframes shflash{0%,30%{opacity:1}100%{opacity:0}}
body.restgo::after{content:"";position:fixed;inset:0;z-index:30;pointer-events:none;box-shadow:inset 0 0 0 6px #2ec85a,inset 0 0 70px rgba(46,200,90,.5);animation:shflash 1.6s ease forwards}
#rest.go{animation:shgo .6s ease 3}
@media (prefers-reduced-motion:reduce){.sh-restbar.go,#rest.go{animation:none}#show.flash::after,body.restgo::after{animation:none;opacity:0}}
.sh-pane-btn{position:absolute;top:8px;right:8px;z-index:3;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;font:700 14px/1 var(--body);backdrop-filter:blur(6px)}
.sh-pane-btn span{font-size:16px}
.sh-lift{position:absolute;inset:0}.sh-lift[hidden],.sh-plan[hidden]{display:none}
.sh-plan{position:absolute;inset:0;overflow-y:auto;padding:46px 10px 10px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.sp-row{background:rgba(255,255,255,.07);border-radius:12px;padding:8px}
.sp-row.cur{box-shadow:0 0 0 2px #ffcc00}
.sp-row.complete{opacity:.6}
.sp-head{display:flex;align-items:center;gap:8px;width:100%;color:#fff;text-align:left}
.sp-thumb{position:relative;flex:none;width:34px;height:34px;border-radius:8px;overflow:hidden;background:#fff}
.sp-thumb img{width:100%;height:100%;object-fit:cover}
.sp-name{flex:1;min-width:0;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-n{font-size:12px;color:rgba(255,255,255,.65);font-weight:700}
.sp-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}
.sp-chip{display:flex;flex-direction:column;align-items:center;min-width:46px;padding:5px 6px;border-radius:9px;background:rgba(255,255,255,.1);color:#fff;font-size:11px;line-height:1.2}
.sp-chip b{font-size:13px}.sp-chip.done{background:#2e8b3e}
.sp-chip.sel{box-shadow:0 0 0 2px #ffcc00}
.sp-chip.add{justify-content:center;font-size:18px;min-width:38px}
.sh-ed{background:rgba(255,255,255,.08);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:8px}
.sh-ed-top{display:flex;align-items:center;gap:10px}
.sh-mini{position:relative;flex:none;width:58px;height:58px;aspect-ratio:auto;margin:0;border-radius:10px;background:#fff}
.sh-mini-i{position:absolute;inset:0;display:grid;place-items:center;color:#5a636c;font:800 16px var(--display);z-index:0}
.sh-mini img{z-index:1}
.sh-ed-name{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.sh-ed-name b,.sh-ed-nb{font:800 17px/1.15 var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-ed-nb{display:block;max-width:100%;padding:0;background:none;color:#fff;text-align:left}
.sh-mini-btn{position:relative;flex:none;padding:0;background:none;border-radius:10px}
.sh-mini-btn .sh-mini{display:block}
.sh-mini-play{position:absolute;right:-4px;bottom:-4px;z-index:2;width:22px;height:22px;border-radius:11px;background:var(--accent);color:#fff;font-size:10px;line-height:22px;text-align:center;box-shadow:0 0 0 2px #181b20}
body.show-open #pv [data-a="pv-open"]{display:none}
body.show-open #pv .pv-actions{display:flex;grid-template-columns:1fr}
body.show-open #pv .pv-actions button{flex:1;width:100%}
.sh-ed-name>span{font-size:13px;color:rgba(255,255,255,.7)}
.sh-ed-nav{display:flex;gap:6px}
.sh-ed-nav button{width:36px;height:36px;border-radius:18px;background:rgba(255,255,255,.12);display:grid;place-items:center}
.sh-ed-nav svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sh-ed-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sh-step{display:flex;align-items:center;background:rgba(0,0,0,.25);border-radius:12px;overflow:hidden}
.sh-step button{flex:none;width:40px;height:46px;color:#fff;font-size:24px;font-weight:700}
.sh-step label{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center}
.sh-step input{width:100%;background:transparent;border:0;color:#fff;text-align:center;font:800 22px/1 var(--display);padding:4px 0 0;-webkit-appearance:none}
.sh-step input::placeholder{color:rgba(255,255,255,.45)}
.sh-step input:focus{outline:none}
.sh-step:focus-within{box-shadow:0 0 0 2px #ffcc00}
.sh-step label span{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);padding-bottom:4px}
.sh-alldone{margin:6px 0;text-align:center;font:700 18px var(--body)}
.sh-log b{font:800 20px/1 var(--display)}.sh-log span{font-size:13px;opacity:.9}
.sh-log:disabled{background:rgba(255,255,255,.12);color:rgba(255,255,255,.7);font-weight:700}
@media (prefers-reduced-motion:reduce){.sh-target span,.sh-live i{animation:none}.sh-target,.sh-bar i,.mb-track i{transition:none}}
.wfun{grid-column:1/-1;margin:0;font-size:calc(13px * var(--ts));color:var(--ink);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.drag{flex:none;width:28px;height:36px;margin-left:-8px;display:grid;place-items:center;color:var(--muted);touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}
.drag svg{width:18px;height:18px;fill:currentColor}
.entry{transition:transform .18s ease,box-shadow .18s ease}
.entry.dragging{transition:none;position:relative;z-index:30;box-shadow:0 12px 30px rgba(0,0,0,.3)}
body.is-dragging{-webkit-user-select:none;user-select:none}
.entry.focus{box-shadow:0 0 0 2px var(--accent)}
.entry-status{margin:0 0 2px;font-size:calc(12px * var(--ts));font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.05em}
.entry-actions{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:16px 0 10px}
.entry-actions .ea-left{justify-self:start}
.ea-mid{display:flex;align-items:flex-start;justify-content:center;gap:14px}
.entry-actions .ea-done{justify-self:end}
.ea-btn{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:56px;background:none;padding:0;color:var(--ink)}
.ea-ic{width:40px;height:40px;border-radius:20px;border:2px solid currentColor;display:grid;place-items:center;transition:background .15s ease,color .15s ease}
.ea-ic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.ea-t{font-size:calc(11px * var(--ts));font-weight:600;line-height:1;white-space:nowrap;color:var(--muted)}
.ea-rm{color:var(--muted)}
.ea-rm.armed{color:var(--accent)!important;text-decoration:none}
.ea-rm.armed .ea-ic{background:var(--accent);border-color:var(--accent);color:#fff}
.ea-rm.armed .ea-t{color:var(--accent)}
.ea-add{color:var(--accent)}
.ea-up{color:var(--ink)}
.ea-done{color:var(--done)}
.ea-done .ea-t{color:var(--done)}
.entry.active .ea-done .ea-ic{background:color-mix(in srgb,var(--done) 16%,transparent)}
.cmp-btn{flex:none}
.entry-status:empty{display:none}
.entry.active:not(.focus){box-shadow:0 0 0 1.5px color-mix(in srgb,var(--accent) 45%,transparent)}
.done-line{display:flex;align-items:center;gap:4px}
.done-detail{padding:2px 4px 6px 30px}
.done-sets{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}
.ds{font-size:calc(13px * var(--ts));background:var(--bg);border-radius:8px;padding:4px 8px}
.ds b{color:var(--muted);margin-right:4px}
.done-acts{display:flex;align-items:center;justify-content:space-between;gap:10px}
.done-row{display:flex;flex-direction:column;align-items:stretch;padding:6px 10px 6px 14px;opacity:.92}
.done-row.open{opacity:1}
.done-main{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:6px 0;text-align:left;white-space:nowrap;overflow:hidden}
.done-main .ck{flex:none;width:22px;height:22px;border-radius:11px;background:var(--done);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:800}
.done-main b{flex:0 1 auto;max-width:32%;overflow:hidden;text-overflow:ellipsis;font-size:calc(15px * var(--ts))}
.dl-meta{flex:1;min-width:0;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:calc(13px * var(--ts))}
.dl-meta .dot{display:inline-block;vertical-align:-1px;margin-right:4px}
.plan-ex.pv-row{grid-template-columns:64px 1fr 34px}
#pv{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px}
.pv-card{width:100%;max-width:440px;background:var(--surface);color:var(--ink);border-radius:18px;padding:14px 14px 10px;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden}
.pv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px}
.pv-head b{font:800 calc(21px * var(--ts))/1.15 var(--display)}
.pv-x{flex:none;width:32px;height:32px;border-radius:16px;background:var(--bg);font-size:22px;line-height:1;text-align:center}
.pv-stage{margin:0 0 8px}
.pv-meta{margin:0 0 4px}
.pv-actions{display:grid;grid-template-columns:1fr 1.4fr;gap:8px;margin-top:10px}
.pv-actions .primary,.pv-actions .secondary{margin:0;white-space:nowrap;font-size:calc(17px * var(--ts));padding:13px 10px}
.pv-bar{height:4px;border-radius:2px;background:var(--line);margin:12px 0 4px;overflow:hidden}
.pv-bar i{display:block;height:100%;background:var(--accent);transform-origin:left;animation:pvbar 10s linear forwards}
@keyframes pvbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.pv-auto{font-size:12px;color:var(--muted);text-align:center;margin:0}
.link{color:var(--accent);font-weight:600;padding:10px 0}
.link.danger{color:var(--muted)}
.armed{color:var(--accent)!important;text-decoration:underline}
.primary{display:block;width:100%;margin:14px 0 6px;padding:15px 16px;border-radius:12px;background:var(--accent);color:var(--accent-ink);font:700 calc(20px * var(--ts))/1 var(--display);text-align:center}
.primary:disabled{opacity:.35}
.primary.armed{background:var(--ink);color:var(--bg)!important;text-decoration:none}
.secondary{display:block;width:100%;margin:6px 0;padding:13px 16px;border-radius:12px;border:1.5px solid var(--line);font-weight:600;text-align:center}
.rack{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;margin:20px 0 10px}
.plate{position:relative;aspect-ratio:1;border-radius:50%;background:var(--pc);color:var(--pi);
  box-shadow:inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10),inset 0 0 0 1px rgba(0,0,0,.25);transition:transform .15s ease,box-shadow .15s ease}
.plate::after{content:"";position:absolute;left:50%;top:50%;width:17%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);
  background:var(--bg);box-shadow:inset 0 0 0 3px rgba(0,0,0,.28),0 0 0 4px rgba(0,0,0,.12)}
.pl-name{position:absolute;left:8%;right:8%;top:20%;text-align:center;font:800 calc(17px * var(--ts))/1 var(--display);letter-spacing:-.01em}
.pl-count{position:absolute;left:0;right:0;bottom:19%;text-align:center;font:600 calc(13px * var(--ts))/1 var(--body);opacity:.8;font-variant-numeric:tabular-nums}
.plate[aria-pressed="true"]{transform:scale(1.05);box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--ink),inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10)}
.plate{transition:transform .18s ease,opacity .18s ease,filter .18s ease,box-shadow .18s ease}
.rack.has-sel .plate[aria-pressed="false"]{opacity:.38;filter:grayscale(.65) brightness(.85);transform:scale(.93)}
.rack .plate[aria-pressed="true"]{transform:scale(1.07);box-shadow:0 0 0 4px var(--bg),0 0 0 8px var(--accent),0 10px 26px color-mix(in srgb,var(--accent) 45%,transparent),inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10)}
.pl-ck{position:absolute;top:-4px;right:-4px;z-index:2;width:30px;height:30px;border-radius:15px;background:var(--accent);color:#fff;font:800 17px/1 var(--body);display:none;place-items:center;box-shadow:0 0 0 3px var(--bg)}
.plate[aria-pressed="true"] .pl-ck{display:grid}
.rack-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px}
/* With a plate picked, Show N exercises stays in view just above the tab bar, and settles in its own place under the plates */
.show-bar.on{position:sticky;bottom:calc(60px + var(--sab));z-index:6;margin:0 -16px;padding:22px 16px 10px;pointer-events:none;
  background:linear-gradient(to top,var(--bg) 62%,color-mix(in srgb,var(--bg) 0%,transparent))}
.show-bar.on .primary{margin:0;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,.28)}
body:has(#rest:not([hidden])) .show-bar.on{bottom:calc(136px + var(--sab))}   /* above the rest timer */
.rack-head .lead{margin:0}
.sel-sum{color:var(--ink)!important;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sel-sum b{color:var(--accent)}
.clear-sel{flex:none;padding:7px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:600 calc(14px * var(--ts))/1 var(--body);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.plate{transition:none}}
@media (prefers-color-scheme:dark){.pl-iron{box-shadow:inset 0 0 0 5px rgba(255,255,255,.14),inset 0 0 0 1.5px rgba(255,255,255,.35)}}
.pl-red{--pc:var(--p-red);--pi:#fff}.pl-blue{--pc:var(--p-blue);--pi:#fff}.pl-yellow{--pc:var(--p-yellow);--pi:#1A1A12}
.pl-green{--pc:var(--p-green);--pi:#fff}.pl-white{--pc:var(--p-white);--pi:#1A1D20}.pl-steel{--pc:var(--p-steel);--pi:#fff}.pl-iron{--pc:var(--p-iron);--pi:#E9ECEF}
.resume{display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;border-radius:12px;background:var(--ink);color:var(--bg);margin:4px 0 6px}
.lib{margin-top:26px;padding-top:14px;border-top:1px solid var(--line)}
.sync{margin:14px 0}.progress{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:8px 0}
.progress i{display:block;height:100%;background:var(--accent);transition:width .3s}
.chips{display:flex;gap:8px;overflow-x:auto;margin:0 -16px 8px;padding:2px 16px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;padding:7px 13px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font-size:calc(14px * var(--ts));white-space:nowrap}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.search{width:100%;font:16px var(--body);padding:11px 14px;margin:6px 0 4px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);-webkit-appearance:none}
.count{margin:10px 2px 6px}
.list{background:var(--surface);border-radius:14px;overflow:hidden}
.ex{display:grid;grid-template-columns:var(--thumb) 1fr 42px;gap:12px;align-items:center;padding:var(--expad);border-top:1px solid var(--line)}
.ex:first-child{border-top:0}
.ex-name{font-weight:600;line-height:1.25}.ex-meta{font-size:calc(13px * var(--ts));color:var(--muted);margin-top:2px}
.thumb{position:relative;width:var(--thumb);height:var(--thumb);border-radius:8px;background:var(--bg);overflow:hidden;display:grid;place-items:center}
.thumb span{font:800 calc(18px * var(--ts)) var(--display);color:var(--muted)}
.thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff}
.add{width:40px;height:40px;border-radius:50%;border:2px solid var(--ink);font-size:calc(22px * var(--ts));line-height:1;text-align:center}
.add.on{background:var(--done);border-color:var(--done);color:#fff;font-size:calc(18px * var(--ts))}
.stage{position:relative;aspect-ratio:4/3;background:#fff;border-radius:14px;overflow:hidden;margin:4px 0 8px}
.stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.stage .f1{animation:frame 2.4s ease-in-out infinite}
@keyframes frame{0%,35%{opacity:0}50%,85%{opacity:1}100%{opacity:0}}
.stage[data-frame="0"] .f1{animation:none;opacity:0}.stage[data-frame="1"] .f1{animation:none;opacity:1}
@media (prefers-reduced-motion:reduce){.stage[data-frame="play"] .f1{animation:none;opacity:0}}
.noimg{position:absolute;inset:0;display:grid;place-items:center;padding:20px;text-align:center;color:#5A636C;margin:0}
.seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--surface);border-radius:10px;padding:3px;margin-bottom:12px}
.seg button{padding:7px 0;border-radius:8px;font-size:calc(14px * var(--ts));font-weight:600;text-align:center;color:var(--muted)}
.seg button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tag{display:inline-flex;align-items:center;gap:6px;font-size:calc(14px * var(--ts));padding:4px 10px;border-radius:6px;background:var(--surface)}
.tags.quiet .tag{background:transparent;border:1px solid var(--line)}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--pc);box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.steps{padding-left:22px;margin:0}.steps li{margin:0 0 10px;padding-left:4px}
.trend{width:100%;height:70px;display:block}
.trend polyline{fill:none;stroke:var(--accent);stroke-width:2.5;vector-effect:non-scaling-stroke}
.trend circle{fill:var(--accent)}
.cta{margin-top:18px}
.det-stage{touch-action:pan-y;-webkit-user-select:none;user-select:none}
.det-stage img{pointer-events:none;-webkit-user-drag:none;user-drag:none}   /* swipes reach the stage, never an image drag */
.gal-nav{position:absolute;top:50%;z-index:2;width:38px;height:38px;margin-top:-19px;border-radius:19px;background:rgba(0,0,0,.45);display:grid;place-items:center;backdrop-filter:blur(4px)}
.gal-nav.prev{left:8px}.gal-nav.next{right:8px}
.gal-nav svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.gal-add{position:absolute;top:8px;right:8px;z-index:2;padding:7px 12px;border-radius:999px;background:var(--accent);color:#fff;font:700 calc(14px * var(--ts))/1 var(--body);box-shadow:0 2px 8px rgba(0,0,0,.25)}
.gal-add.on{background:var(--done)}
.gal{margin:2px 0 10px}
.gal-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}
.gal-strip::-webkit-scrollbar{display:none}
.gal-th{flex:none;width:76px;display:flex;flex-direction:column;gap:4px;text-align:left;scroll-snap-align:center;opacity:.72}
.gal-th.cur{opacity:1}
.gal-img{position:relative;width:76px;height:57px;border-radius:9px;overflow:hidden;background:var(--surface);display:grid;place-items:center}
.gal-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff}
.gal-in{font:800 15px var(--display);color:var(--muted)}
.gal-th.cur .gal-img{box-shadow:0 0 0 3px var(--accent)}
.gal-img{transition:box-shadow .2s ease}.gal-th{transition:opacity .2s ease}
.det-stage.swap{animation:galin .28s ease}
@keyframes galin{from{opacity:.25}}
@media (prefers-reduced-motion:reduce){.det-stage.swap{animation:none}}
.gal-ok{position:absolute;right:3px;bottom:3px;width:18px;height:18px;border-radius:9px;background:var(--done);color:#fff;font:800 11px/18px var(--body);text-align:center;font-style:normal}
.gal-name{font-size:calc(11px * var(--ts));line-height:1.2;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gal-count{margin:2px 0 0;font-size:calc(12px * var(--ts));color:var(--muted)}
.ver{font-size:calc(12px * var(--ts));color:var(--muted);margin:14px 0 0;opacity:.8}
#upd{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.updp{width:100%;max-width:640px;background:var(--surface);color:var(--ink);border-radius:22px 22px 0 0;padding:20px 18px calc(16px + var(--sab));display:flex;flex-direction:column;gap:8px;
  box-shadow:0 -8px 30px rgba(0,0,0,.25)}
.updtag{align-self:flex-start;background:var(--accent);color:#fff;font-size:calc(12px * var(--ts));font-weight:800;padding:4px 10px;border-radius:999px}
.updt{margin:6px 0 0;font:800 calc(26px * var(--ts))/1.1 var(--display)}
.upds{color:var(--muted);font-size:calc(14px * var(--ts))}
.updl{display:flex;flex-direction:column;gap:10px;margin:8px 0 6px}
.updi{display:flex;gap:12px;align-items:flex-start;background:var(--bg);border-radius:14px;padding:12px}
.updic{font-size:calc(24px * var(--ts));line-height:1.1;flex:none}
.updi b{display:block;font-size:calc(15px * var(--ts))}
.updi span{display:block;color:var(--muted);font-size:calc(13px * var(--ts));line-height:1.35;margin-top:2px}
.updmsg{font-size:calc(14px * var(--ts))}.updmsg:empty{display:none}
.updgo{padding:14px;border-radius:12px;background:var(--accent);color:#fff;font:700 calc(19px * var(--ts))/1 var(--display);text-align:center}
.updgo:disabled{opacity:.6}
.updlater{padding:12px;border-radius:12px;background:var(--bg);color:var(--ink);font-weight:600;text-align:center}
.updlater[hidden]{display:none}
.chips.wrap{flex-wrap:wrap;overflow:visible;margin:0 0 6px;padding:2px 0}
.seg4{grid-template-columns:repeat(4,1fr)}
.seg2{grid-template-columns:repeat(2,1fr)}
.cal{background:var(--surface);border-radius:14px;padding:6px 6px 6px}
.cal-head{display:flex;align-items:center;justify-content:space-between;padding:0 2px 2px}
.cal-head b{font:800 calc(17px * var(--ts))/1 var(--display)}
.cal-nav{width:44px;height:34px;font-size:calc(24px * var(--ts));line-height:1;text-align:center;color:var(--accent);border-radius:8px}
.cal-nav:disabled{opacity:.25}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cal-wd{text-align:center;font-size:calc(12px * var(--ts));font-weight:700;color:var(--muted);padding-bottom:2px}
.cd{position:relative;height:calc(36px * var(--ts));padding:0;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center}
.cd .cd-n{font-size:calc(14px * var(--ts));font-weight:600;color:var(--muted);line-height:1}
.cd.has{background:var(--bg)}
.cd.has .cd-n{color:var(--ink);font-weight:800}
.cd.today .cd-n{color:var(--accent)}
.cd.today{box-shadow:inset 0 0 0 1.5px var(--accent)}
.cd.sel{background:var(--ink)}.cd.sel .cd-n{color:var(--bg)}
.cd-dots{display:flex;flex-wrap:nowrap;justify-content:center;align-items:center;gap:2px;height:6px}
.cd-dots:empty{display:none}
.cd-dots .dot{width:6px;height:6px;flex:none}
.cd.sel .dot{box-shadow:0 0 0 1px var(--bg)}
.cd-more{font-size:9px;font-weight:700;color:var(--muted);line-height:6px}
.cd:disabled{cursor:default}
.month-sum{margin:12px 2px 6px}
.legend{display:flex;flex-wrap:wrap;gap:6px 12px;margin:4px 2px 6px}
.lg{display:inline-flex;align-items:center;gap:5px;font-size:calc(13px * var(--ts))}
.lg b{font-variant-numeric:tabular-nums}
.lg.zero{opacity:.45}
.weeks{width:100%;height:auto;display:block;background:var(--surface);border-radius:14px;padding:8px 6px 2px}
.weeks .gl{stroke:var(--line);stroke-width:1}
.weeks .ax{font:calc(10px * var(--ts)) var(--body);fill:var(--muted)}
.weeks rect{stroke:rgba(0,0,0,.18);stroke-width:.5}
.f-red{fill:var(--p-red)}.f-blue{fill:var(--p-blue)}.f-yellow{fill:var(--p-yellow)}.f-green{fill:var(--p-green)}.f-white{fill:var(--p-white)}.f-steel{fill:var(--p-steel)}.f-iron{fill:var(--p-iron)}
@media (prefers-color-scheme:dark){.weeks rect{stroke:rgba(255,255,255,.22)}}
.balance{background:var(--surface);border-radius:14px;padding:6px 12px}
.bcard{background:var(--surface);border-radius:16px;padding:12px 14px 14px;margin:6px 0 16px}
.bcard h2{margin:0 0 6px}
.bsum{display:flex;align-items:center;justify-content:space-between;gap:10px}
.bsum b{display:block;font:800 calc(18px * var(--ts))/1.25 var(--display);margin-top:3px}
.btiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.btile{background:var(--bg);border-radius:12px;padding:9px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.btile .k{font-size:calc(11.5px * var(--ts));text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.btile .v{font:800 calc(22px * var(--ts))/1.1 var(--display)}
.btile .s{font-size:calc(12.5px * var(--ts));font-weight:700;color:var(--muted)}
.btile .s.good{color:#22a559}.btile .s.warn{color:#f59e0b}.btile .s.bad{color:#ef4444}
.acc{margin-top:12px}
.acc-h{display:flex;justify-content:space-between;font-size:calc(13px * var(--ts));color:var(--muted);margin-bottom:5px}
.acc-h b{color:var(--ink)}
.acc-bar{height:8px;border-radius:4px;background:var(--bg);overflow:hidden}
.acc-bar i{display:block;height:100%;border-radius:4px;background:var(--accent)}
.acc-more{display:block;width:100%;text-align:left;margin-top:8px;font-size:calc(13px * var(--ts));color:var(--muted);line-height:1.35;padding:0}
.acc-more b{color:var(--accent)}
.bform{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 10px;margin-top:10px}
.bform .wide{grid-column:1/-1}
.bform h3{margin:8px 0 -2px;font:700 calc(16px * var(--ts))/1.2 var(--display)}
.bform h3 small,.bf small{font:500 calc(12px * var(--ts)) var(--body);color:var(--muted)}
.bf{display:flex;flex-direction:column;gap:5px;font-size:calc(13px * var(--ts));font-weight:600;min-width:0}
.bf input{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 11px;font:600 16px var(--body);color:var(--ink)}
.bf-note{margin:-4px 0 0;font-size:calc(12.5px * var(--ts));color:var(--muted)}
.bf-note:empty{display:none}
.bseg{display:flex;gap:6px}
.bseg button{flex:1;padding:10px 6px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:600 15px var(--body)}
.bseg button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}
.bf-done{display:block;width:100%;margin-top:14px;padding:12px}
.goal-chips.wrap{flex-wrap:wrap;overflow:visible}
.spath{background:var(--surface);border-radius:16px;padding:12px 14px;margin:10px 0}
.spath p{margin:6px 0;font-size:calc(14px * var(--ts));line-height:1.4}
.spath .chip{margin-top:6px}
.sp-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sp-h b{font:800 calc(17px * var(--ts))/1.2 var(--display)}
.sp-i{font-size:22px;line-height:1}
.brisks{background:var(--surface);border-radius:16px;padding:2px 14px}
.brisk{display:grid;grid-template-columns:10px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--line)}
.brisk:first-child{border-top:0}
.brisk>i{width:10px;height:10px;border-radius:5px;margin-top:5px;background:#9aa3ae}
.brisk.high>i{background:#ef4444}.brisk.med>i{background:#f59e0b}
.brisk p{margin:3px 0 0;line-height:1.4}
.brep h2{margin:8px 0 6px;font-size:calc(19px * var(--ts))}
.brep p{line-height:1.45}
.brep h3{margin:14px 0 6px;font:700 calc(16px * var(--ts))/1.2 var(--display)}
.bstale{font-size:calc(13px * var(--ts));color:#f59e0b}
.bareas{margin-top:8px}
.barea{display:grid;grid-template-columns:88px 1fr;gap:10px;align-items:start;padding:8px 0;border-top:1px solid var(--line)}
.barea p{margin:2px 0 0}
.bst{justify-self:start;font-size:calc(11.5px * var(--ts));font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(154,163,174,.2)}
.bst.strong{background:rgba(34,165,89,.22);color:#22a559}.bst.weak{background:rgba(239,68,68,.18);color:#ef4444}
.bimps{margin:0;padding-left:20px}.bimps li{margin:6px 0}.bimps p{margin:2px 0 0}
.bpri{font-size:calc(11px * var(--ts));font-weight:800;color:var(--accent)}
.bmore{margin:0;padding-left:18px;font-size:calc(13.5px * var(--ts));line-height:1.4}
.blx{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:1px;flex:none}
.blvl{font-size:calc(11.5px * var(--ts));font-weight:800;color:var(--ink);opacity:.85}
.btiles.open .btile{background:var(--surface)}
.bfoot{margin:22px 0 8px}
.depth{margin:-2px 0 12px}
.nextmini{background:var(--surface);border-radius:16px;padding:12px 14px;margin:4px 0 14px;display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center}
.nextmini .ins-k{grid-column:1/-1}
.nextmini .ins-groups{font-size:calc(18px * var(--ts))}
.more-link{display:block;margin:10px 0 4px;font-weight:700}
.acc-line{display:block;margin-top:10px;padding:0;text-align:left;font-size:calc(13px * var(--ts));color:var(--muted)}
.acc-line b{color:var(--ink)}
.bchips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}
.bchips .bst{font-size:calc(12.5px * var(--ts));padding:4px 10px}
.bchip{background:var(--surface);border-radius:999px;padding:6px 11px;font-size:calc(13px * var(--ts));color:var(--muted)}
.bchip b{color:var(--ink)}
.spath.short p{margin:4px 0 8px}
.bimps li b{font-weight:700}
.brisks.short .brisk{padding:9px 0}
.rpe{margin:12px 0 4px;display:flex;flex-direction:column;gap:6px}
.rpe-btns{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.rpe-btns button{height:38px;padding:0;border-radius:9px;background:var(--bg);border:1px solid var(--line);color:var(--ink);font:700 15px/1 var(--body);display:grid;place-items:center;text-align:center;min-width:0}
.sess .rpe-btns button{background:var(--surface)}
.rpe-btns > button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff;outline:0}
.add-act{margin:10px 0 4px}
.actform{margin-top:10px}
.actform h3{margin:0 0 8px;font:700 calc(17px * var(--ts))/1.2 var(--display)}
.af-q{margin:12px 0 6px}
.af-btns{margin-top:12px;gap:14px;align-items:center}
.zbar{position:relative;display:flex;height:14px;border-radius:7px;overflow:visible;background:var(--surface);margin:8px 0 4px}
.zbar i{display:block;height:100%}
.zbar i:first-child{border-radius:7px 0 0 7px}.zbar i:nth-child(3){border-radius:0 7px 7px 0}
.zbar .z1{background:#22a559}.zbar .z2{background:#f59e0b}.zbar .z3{background:#ef4444}
.zbar b{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--ink);border-radius:1px}
.zlab{display:flex;justify-content:space-between}
.alist{background:var(--surface);border-radius:16px;padding:2px 14px}
.arow{display:grid;grid-template-columns:28px 1fr auto auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}
.arow:first-child{border-top:0}
.a-m{display:flex;flex-direction:column;min-width:0}
.a-l{font:800 calc(16px * var(--ts))/1 var(--display)}
.nextcard{background:var(--surface);border-radius:16px;padding:12px 14px 14px;margin:6px 0 18px}
.nextcard h2{margin:0 0 8px}
.goal-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -2px;padding:2px}
.goal-chips::-webkit-scrollbar{display:none}
.goal-chip{flex:none;display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:600 calc(13.5px * var(--ts))/1 var(--body);white-space:nowrap}
.goal-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
.goal-why{margin:8px 0 4px}
.ins-top{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px;align-items:center}
.bmap{width:100%;height:auto;display:block}
.bm-n{fill:color-mix(in srgb,var(--ink) 16%,transparent)}
.bm-p{stroke:var(--surface);stroke-width:1.5}
.bm-p.rec{stroke:var(--ink);stroke-dasharray:3 2;stroke-width:1.5}
.bm-t{font-size:11px;fill:var(--muted)}
.ins-next{display:flex;flex-direction:column;gap:5px}
.ins-k{font-size:calc(11.5px * var(--ts));text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.ins-groups{font:800 calc(20px * var(--ts))/1.15 var(--display)}
.ins-groups .dot{margin-right:2px}
.nextcard .legend{margin:8px 0 4px}
.ins-rows{margin:6px 0 4px}
.ins-row{display:grid;grid-template-columns:86px 1fr 40px 104px;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:calc(13px * var(--ts))}
.ins-name{display:flex;align-items:center;gap:6px}
.ins-bar{position:relative;height:9px;border-radius:5px;background:var(--bg)}
.ins-bar i{position:absolute;inset:0 auto 0 0;border-radius:5px}
.ins-bar b{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink);opacity:.55}
.ins-n{text-align:right;font-variant-numeric:tabular-nums;color:var(--muted)}
.ins-s{font-weight:700;font-size:calc(12px * var(--ts))}
.ins-btns{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.ws-tl{display:inline-flex;align-items:center;gap:4px}
.ws-reset{min-width:22px;height:20px;margin:-4px -6px -4px 0;padding:0 6px;border-radius:10px;background:color-mix(in srgb,var(--ink) 12%,transparent);color:var(--ink);font:800 12px/20px var(--body);letter-spacing:0;text-transform:none}
.ws-reset.armed{background:var(--accent);color:#fff!important;font-size:10.5px;text-decoration:none}
.ws .ws-tl{display:flex;justify-content:center;align-items:center;gap:4px}
.ws-nudge{grid-column:1/-1;width:100%;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent) 14%,var(--surface));color:var(--ink);font:500 calc(14px * var(--ts))/1.2 var(--body);text-align:left}
.ws-nudge b{color:var(--accent)}
.tpl-save{border-style:dashed}
.tshelf{margin:4px 0 18px}
.ts-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px}
.ts-head h2{margin:0}
.ts-row{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scroll-snap-type:x proximity;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.ts-row::-webkit-scrollbar{display:none}
.tcard{position:relative;flex:none;width:min(calc(72 * var(--pvw)),270px);scroll-snap-align:start;border-radius:20px;background:linear-gradient(145deg,var(--pc),color-mix(in srgb,var(--pc) 55%,#000));color:var(--pi);box-shadow:0 6px 18px rgba(0,0,0,.18);overflow:hidden}
.tcard::after{content:"";position:absolute;right:-38px;top:-38px;width:130px;height:130px;border-radius:50%;border:16px solid rgba(255,255,255,.12);pointer-events:none}
.tc-main{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%;padding:14px 14px 12px;background:none;color:inherit;text-align:left}
.tc-top{display:flex;gap:6px;align-items:center;min-height:28px;padding-right:46px}
.tc-badge{padding:4px 9px;border-radius:999px;background:#ffd23f;color:#1a1a12;font:800 calc(11.5px * var(--ts))/1 var(--body)}
.tc-badge.soft{background:rgba(255,255,255,.22);color:inherit}
.tc-n{font:800 calc(12px * var(--ts))/1 var(--body);opacity:.85}
.tc-name{font:800 calc(23px * var(--ts))/1.05 var(--display);letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tc-groups{display:flex;flex-wrap:wrap;gap:5px}
.tc-g{font-style:normal;padding:3px 8px;border-radius:999px;background:var(--pc);color:var(--pi);font:700 calc(11.5px * var(--ts))/1.2 var(--body);box-shadow:0 0 0 1.5px rgba(255,255,255,.55)}
.tc-ph{display:flex;align-items:center}
.tc-im{position:relative;width:46px;height:46px;border-radius:23px;overflow:hidden;background:#fff;box-shadow:0 0 0 2.5px rgba(255,255,255,.9);margin-right:-8px}
.tc-im img{width:100%;height:100%;object-fit:cover}
.tc-more{margin-left:14px;font:800 calc(14px * var(--ts)) var(--body);opacity:.9}
.tc-meta{display:flex;flex-wrap:wrap;gap:4px 10px;font:600 calc(12.5px * var(--ts))/1.2 var(--body);opacity:.92}
.tc-go{align-self:stretch;margin-top:2px;padding:9px 12px;border-radius:12px;background:rgba(0,0,0,.25);color:#fff;font:800 calc(15px * var(--ts))/1 var(--display);text-align:center}
.pl-white .tc-go,.pl-yellow .tc-go{background:rgba(0,0,0,.78)}
.tc-more-btn{position:absolute;top:8px;right:8px;z-index:1;width:44px;height:44px;padding:0;border-radius:22px;background:rgba(0,0,0,.3);color:#fff;display:grid;place-items:center;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.25)}
.tc-more-btn svg{width:22px;height:22px;fill:currentColor;display:block}
#tsheet{position:fixed;inset:0;z-index:85;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding-top:calc(var(--band,44px) + 8px)}
.tsh{width:100%;max-width:560px;background:var(--bg);border-radius:20px 20px 0 0;padding:16px 16px calc(18px + var(--sab));display:flex;flex-direction:column;gap:10px}
.tsh-t{font:800 calc(20px * var(--ts))/1 var(--display)}
.tsh p{margin:0}
#tsh-name{padding:12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:700 calc(17px * var(--ts)) var(--body)}
.tsh-btns{display:grid;grid-template-columns:1fr 1.4fr;gap:8px}
.tsh-btns button{margin:0}
.pc-btn{display:flex;align-items:center;gap:12px;width:100%;margin-top:14px;color:var(--ink);text-align:left}
.ach-btn{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#3a1250,#141a33);color:#fff;text-align:left}
.ach-i{font-size:30px}
.ach-btn b{display:block;font-size:calc(15px * var(--ts))}
.ach-btn small{display:block;margin-top:2px;color:rgba(255,255,255,.75);font-size:calc(12.5px * var(--ts));line-height:1.3}
.ach-go{margin-left:auto;font-size:26px;opacity:.8}
.pc-src{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.pc-src .chip{display:flex;justify-content:center;text-align:center;padding:10px 8px;font-weight:700}
.pc-again{display:flex;justify-content:space-between}
.pc-btn>span:first-child{font-size:26px}
.pc-btn b{display:block;font-size:calc(15px * var(--ts))}
.pc-btn small{display:block;color:var(--muted);font-size:calc(12.5px * var(--ts));margin-top:2px}
body.pc-open{overflow:hidden}
#pc{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;padding-top:calc(var(--band,44px) + 8px)}   /* below Scriptable's own Close and Share */
.pc-sheet{width:100%;max-width:560px;max-height:100%;overflow-y:auto;background:var(--bg);border-radius:20px 20px 0 0;padding:12px 16px calc(16px + var(--sab));display:flex;flex-direction:column;gap:10px}
.pc-head{display:flex;align-items:center;justify-content:space-between}
.pc-head b{font:800 calc(20px * var(--ts))/1 var(--display)}
.pc-x{flex:none;width:40px;height:40px;padding:0;border-radius:20px;background:color-mix(in srgb,var(--ink) 14%,transparent);display:grid;place-items:center}
.pc-x svg{width:18px;height:18px;fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linecap:round}
#pc-cv{width:100%;height:auto;max-height:calc(52 * var(--pvh));object-fit:contain;border-radius:12px;background:#000;display:block}
.pc-opts{display:flex;flex-direction:column;gap:6px}
.pc-opts .seg{margin:0}
.pc-caprow{display:flex;gap:8px}
.pc-caprow input{flex:1;min-width:0;padding:11px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:600 calc(15px * var(--ts)) var(--body)}
.pc-dice{flex:none;width:46px;padding:0;border-radius:12px;background:var(--surface);font-size:22px;line-height:1;display:grid;place-items:center}
.pc-fact{background:var(--surface);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.pc-fact.off .pcf-t{opacity:.45;text-decoration:line-through}
.pcf-h{display:flex;align-items:center;justify-content:space-between}
.pcf-h b{font-size:calc(13px * var(--ts))}
.pcf-t{margin:0;font-size:calc(14px * var(--ts));line-height:1.35}
.pcf-ai{color:var(--muted);font-style:normal;white-space:nowrap}
.pc-fact .chip{align-self:flex-start}
.pc-qr{align-self:flex-start}
.pc-sky{margin:0;padding:8px 12px;border-radius:12px;background:var(--surface);font-size:calc(14px * var(--ts));line-height:1.35}
.pc-sky small{font-size:calc(12px * var(--ts))}
.pc-btns{display:grid;grid-template-columns:1.3fr 1fr;gap:8px}
.pc-btns button{margin:0}
body.pc-open #toast{z-index:90}
.ins-btns button{margin:0}
.bal{display:grid;grid-template-columns:92px 1fr 26px 74px;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}
.bal:first-child{border-top:0}
.bal-name{display:flex;align-items:center;gap:6px;font-size:calc(14px * var(--ts));font-weight:600}
.bal-bar{height:10px;border-radius:5px;background:var(--bg);overflow:hidden}
.bal-bar i{display:block;height:100%;border-radius:5px;background:var(--pc);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.bal-n{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.bal-d{text-align:right}
.lifts{background:var(--surface);border-radius:14px;overflow:hidden}
.lift{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 14px;border-top:1px solid var(--line)}
.lift:first-child{border-top:0}
.lift b{display:block;font-weight:600;line-height:1.25}
.lift .up{color:var(--done);font-weight:700}.lift .down{color:var(--accent);font-weight:700}
.mini{width:90px;height:30px;flex:none}
.mini polyline{fill:none;stroke:var(--accent);stroke-width:2;vector-effect:non-scaling-stroke}
.strava{margin:12px 0 4px;padding:12px 14px;border-radius:12px;background:var(--bg)}
.st-k{color:#FC4C02;margin:0 0 8px}
.st-post{background:var(--surface);border-radius:10px;padding:10px 12px;margin-bottom:8px}
.st-title{font-weight:800;margin:0 0 4px}
.st-desc{white-space:pre-line;margin:0;font-size:calc(15px * var(--ts))}
.st-actions{display:flex;flex-wrap:wrap;gap:6px}
textarea.search{resize:none;line-height:1.4}
.secondary.ai{border-color:var(--accent);color:var(--accent);font-weight:700}
.busy{animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.busy{animation:none}}
.kicker{font-size:calc(13px * var(--ts));font-weight:700;color:var(--accent);margin:8px 0 0}
.keybox{background:var(--surface);border-radius:14px;padding:14px;margin:18px 0 4px;border:1.5px dashed var(--accent)}
.keyrow{display:flex;gap:8px;align-items:center}
.keyrow input{flex:1;min-width:0;font:16px var(--body);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);-webkit-appearance:none}
.plan-ex{grid-template-columns:64px 1fr}
.skel .sk{height:12px;border-radius:6px;background:var(--line);margin:6px 0}
.skel .sk1{width:70%}.skel .sk2{width:45%}
.skel{animation:pulse 1.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.skel{animation:none}}
.plan-ex .ex-meta b{color:var(--ink);font-weight:700}
.coach-note{margin:2px 0 4px;color:var(--ink)}
.ai-btn{display:block;width:100%;margin:12px 0 4px;padding:12px;border-radius:12px;border:1.5px solid var(--accent);color:var(--accent);font-weight:700;text-align:center}
.coach{margin:12px 0 4px;padding:12px 14px;border-radius:12px;background:var(--bg)}
.coach .kicker{margin:0 0 2px}
.coach-h{font:800 calc(20px * var(--ts))/1.2 var(--display);margin:0 0 6px}
.coach h3{font-size:calc(13px * var(--ts));text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 0 4px}
.coach ul{margin:0;padding-left:18px}.coach li{margin:0 0 4px}
.focus-row{padding:6px 0;border-top:1px solid var(--line)}
.focus-top{display:flex;align-items:center;gap:8px}
.focus-row p{margin:2px 0 0 18px}
.int{margin-left:auto;font-size:calc(13px * var(--ts));font-weight:700;padding:2px 8px;border-radius:6px}
.int-light{background:rgba(46,139,62,.16);color:var(--done)}
.int-moderate{background:rgba(242,183,5,.22);color:var(--ink)}
.int-hard{background:rgba(200,16,46,.15);color:var(--accent)}
/* Launch screen (app-blueprints · launch-screen 1.0.0) */
.splash{--sp-bg:#0E1116;--sp-ink:#F6F7F9;--sp-accent:#A3E635;--sp-accent2:#2DD4BF;--sp-muted:#9AA3AE;--sp-font:var(--display);
  position:fixed;inset:0;z-index:90;background:var(--sp-bg);color:var(--sp-ink);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;cursor:pointer;
  animation:spOut .4s ease 2.4s forwards}
.splash.gone{display:none}
.spIcon{width:148px;height:148px;opacity:0;transform:scale(.86);animation:spIn .5s cubic-bezier(.2,.9,.3,1.2) .05s forwards}
.spIcon svg{width:100%;height:100%;display:block;overflow:visible}
.spFrame{fill:none;stroke:var(--sp-ink);stroke-opacity:.35;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:0;animation:spFade .4s ease .25s forwards}
.spDraw{fill:none;stroke:var(--sp-ink);stroke-width:13;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:spDraw .8s ease-in-out .15s forwards}
.spPop{fill:var(--sp-accent);transform-box:fill-box;transform-origin:center;transform:scale(0);animation:spPop .45s cubic-bezier(.3,1.7,.5,1) .75s forwards}
.spDetail{fill:var(--sp-ink);opacity:0;animation:spFade .3s ease 1.05s forwards}
.spSweep{fill:none;stroke:var(--sp-accent2);stroke-width:7;stroke-linecap:round;opacity:0;transform:translateX(var(--sp-sweep-from,-120px));animation:spSweep 1s ease-in-out .95s forwards}
.spWord{font:800 40px/1 var(--sp-font,ui-rounded,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;opacity:0;transform:translateY(10px);animation:spUp .45s ease 1.05s forwards}
.spWord span{color:var(--sp-accent)}
.spTag{font:600 15px/1.3 -apple-system,system-ui,sans-serif;letter-spacing:.06em;color:var(--sp-muted);opacity:0;transform:translateY(8px);animation:spUp .45s ease 1.4s forwards}
@keyframes spIn{to{opacity:1;transform:scale(1)}}
@keyframes spFade{to{opacity:1}}
@keyframes spDraw{to{stroke-dashoffset:0}}
@keyframes spPop{to{transform:scale(1)}}
@keyframes spSweep{0%{opacity:0}15%{opacity:1}100%{opacity:1;transform:translateX(0)}}
@keyframes spUp{to{opacity:1;transform:none}}
@keyframes spOut{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){
  .splash *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}
  .splash{animation:spOut .3s ease 1.6s forwards!important}
}
.ai-mark{font-style:normal;font-size:calc(14px * var(--ts))}
.row{flex-wrap:wrap;gap:0 18px}
.note{font-size:calc(14px * var(--ts));color:var(--muted);border-left:3px solid var(--accent);padding:2px 0 2px 10px;margin:4px 0 0}
.disclaimer{background:var(--surface);border-radius:14px;padding:16px 16px 6px;margin:8px 0 6px}
.disclaimer p{margin:0 0 12px}
.empty{padding:30px 0}.empty-line{padding:20px 4px;color:var(--muted)}
.entry{background:var(--surface);border-radius:14px;padding:12px 14px 4px;margin:0 0 12px}
.entry-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.entry-name{font:800 calc(21px * var(--ts))/1.1 var(--display);padding:4px 0;color:var(--ink)}
.set-row{display:grid;grid-template-columns:26px 1fr 1fr 44px 28px;gap:8px;align-items:center;margin-top:8px}
.set-row.head{font-size:calc(12px * var(--ts));color:var(--muted);margin-top:4px}
.set-row .n{font-weight:700;color:var(--muted);text-align:center}
.set-row input{width:100%;font:600 17px var(--body);padding:9px 6px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-align:center;-webkit-appearance:none}
.tick{height:40px;border-radius:8px;border:2px solid var(--line);font-weight:800;text-align:center;color:var(--muted)}
.set-row.done .tick{background:var(--done);border-color:var(--done);color:#fff}
.set-row.done input{border-color:transparent;background:transparent}
.x{height:40px;color:var(--muted);font-size:calc(20px * var(--ts));text-align:center}
.duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch;margin:0 0 12px}
.entry.half{margin:0;padding:10px 8px 2px;min-width:0;display:flex;flex-direction:column}
.half .entry-actions{margin-top:auto}
.half .drag{display:none}
.half .entry-status{font-size:calc(10.5px * var(--ts));margin-bottom:0}
.half .entry-head{gap:4px;align-items:flex-start}
.half .entry-name{font-size:calc(16px * var(--ts));line-height:1.1;padding:2px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-width:0;overflow-wrap:anywhere}
.half .pv-btn{width:30px;height:30px;border-radius:15px}
.half .pv-btn svg{width:16px;height:16px}
.half .muted.small,.half .between-note,.half .coach-note{font-size:calc(11.5px * var(--ts));line-height:1.25;margin:4px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.half .set-row{grid-template-columns:12px minmax(0,1fr) minmax(0,1fr) 30px 14px;gap:4px;margin-top:6px}
.half .set-row.head{font-size:calc(10.5px * var(--ts))}
.half .set-row.head span:first-child{visibility:hidden}
.half .set-row.head span:nth-child(2),.half .set-row.head span:nth-child(3){text-align:center}
.half .set-row .n{font-size:13px}
.half .set-row input{font-size:16px;padding:8px 2px;border-radius:7px}
.half .tick{height:36px;border-radius:7px;font-size:14px;padding:0}
.half .x{height:36px;font-size:16px;padding:0}
.half .entry-actions{gap:2px;padding:12px 0 8px}
.half .ea-btn{min-width:0;gap:3px}
.half .ea-ic{width:34px;height:34px;border-radius:17px}
.half .ea-ic svg{width:17px;height:17px}
.half .ea-t{font-size:calc(9.5px * var(--ts))}
.card-pv{display:block;width:100%;aspect-ratio:3/4;margin:0;padding:0;border:0;border-radius:12px;background:#fff;overflow:hidden}
.entry.idle{display:grid;grid-template-columns:30% minmax(0,1fr);column-gap:10px;padding:10px 10px 2px}
.entry.idle>.card-pv{grid-column:1;grid-row:1;align-self:start;margin-top:2px}
.idle-main{grid-column:2;grid-row:1;min-width:0}
.entry.idle>.entry-actions{grid-column:1/-1}
.idle .entry-status:empty{display:none}
.idle .pv-btn{display:none}
.idle .entry-head{align-items:flex-start;gap:4px}
.idle .drag{width:22px;height:26px;margin-left:-4px}
.idle .entry-name{font-size:calc(17px * var(--ts));line-height:1.12;padding:2px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.idle .muted.small{font-size:calc(12px * var(--ts));margin:2px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.idle .between-note,.idle .coach-note{font-size:calc(12px * var(--ts));margin:4px 0 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.idle .set-row{grid-template-columns:14px minmax(0,1fr) minmax(0,1fr) 34px 18px;gap:5px;margin-top:5px}
.idle .set-row.head{font-size:calc(10.5px * var(--ts));margin-top:6px}
.idle .set-row.head span:first-child{visibility:hidden}
.idle .set-row.head span:nth-child(2),.idle .set-row.head span:nth-child(3){text-align:center}
.idle .set-row .n{font-size:13px}
.idle .set-row input{font-size:16px;padding:6px 2px;border-radius:7px}
.idle .tick{height:32px;border-radius:7px;font-size:13px;padding:0}
.idle .x{height:32px;font-size:16px;padding:0}
.idle .entry-actions{padding:8px 0 6px}
.idle .ea-ic{width:32px;height:32px;border-radius:16px}
.idle .ea-ic svg{width:16px;height:16px}
.idle .ea-t{font-size:calc(10px * var(--ts))}
.card-pv img{object-fit:cover;z-index:1}
.card-pv-i{position:absolute;inset:0;display:grid;place-items:center;font:800 28px var(--display);color:#5a636c}
.card-pv-play{position:absolute;right:8px;bottom:8px;z-index:2;width:30px;height:30px;border-radius:15px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;line-height:30px;text-align:center}
#rest{position:fixed;left:12px;right:12px;bottom:calc(68px + var(--sab));display:flex;align-items:center;gap:14px;
  padding:10px 16px;border-radius:14px;background:var(--ink);color:var(--bg);z-index:19;overflow:hidden;max-width:616px;margin:0 auto}
#rest[hidden]{display:none}
.rest-fill{position:absolute;inset:0 auto 0 0;width:calc(var(--p,0) * 100%);background:currentColor;opacity:.13;transition:width .25s linear}
.rest-label{font-size:calc(14px * var(--ts));opacity:.75;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rest:has(.rest-label.act){flex-wrap:wrap;row-gap:2px}
.rest-label.act{opacity:1;font-weight:700;flex-basis:100%;order:-1;position:relative}
.between-note{margin:2px 0 4px;padding:6px 9px;border-radius:8px;background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--ink)}
.ex-meta.between{color:var(--ink);font-weight:600}
.reqs{background:var(--surface);border-radius:12px;padding:10px 12px;margin:4px 0 10px}
.reqs-h{margin:0 0 6px;font-size:calc(12px * var(--ts));font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.req{display:flex;gap:8px;padding:5px 0;border-top:1px solid var(--line)}
.req:first-of-type{border-top:0}
.req-ck{flex:none;width:20px;height:20px;border-radius:10px;background:var(--done);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800;margin-top:1px}
.req.no .req-ck{background:var(--accent)}
.req b{display:block;font-size:calc(14px * var(--ts))}
.req div span{display:block;font-size:calc(13px * var(--ts));color:var(--muted)}
.rest-time{font:800 calc(28px * var(--ts))/1 var(--display);font-variant-numeric:tabular-nums;margin-right:auto;min-width:3ch}
#rest button{font-weight:700;font-size:calc(15px * var(--ts));padding:6px 0;position:relative}
#rest.go{background:var(--done);color:#fff}
#toast{position:fixed;left:50%;top:calc(var(--band,44px) + 8px);transform:translate(-50%,-8px);max-width:calc(88 * var(--pvw));padding:8px 16px;border-radius:12px;
  background:var(--ink);color:var(--bg);font-size:calc(15px * var(--ts));font-weight:600;z-index:30;pointer-events:none;text-align:center;
  opacity:0;visibility:hidden;transition:opacity .2s ease,transform .2s ease,visibility .2s}
#toast.show{opacity:1;visibility:visible;transform:translate(-50%,0)}#toast.err{background:var(--accent);color:#fff}
#tabs{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(5,1fr);background:var(--surface);border-top:1px solid var(--line);
  padding-bottom:var(--sab);z-index:20}
#tabs button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 0 10px;font:600 calc(12px * var(--ts)) var(--body);color:var(--muted)}
#tabs button[aria-current="page"]{color:var(--ink)}
#tabs svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sess{background:var(--surface);border-radius:14px;margin:0 0 10px;overflow:hidden}
.sess-head{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:13px 14px}
.sess-head b{display:block;font:800 calc(19px * var(--ts))/1.15 var(--display)}
.dots{display:flex;gap:4px;flex:none}
.sess-body{padding:0 14px 6px;border-top:1px solid var(--line)}
.sess-ex{padding:10px 0 8px;border-bottom:1px solid var(--line)}
.sess-ex .entry-name{font-size:calc(18px * var(--ts));display:block}
.row{display:flex;justify-content:space-between}
@media (min-width:520px){html:not([data-rot]) .rack{grid-template-columns:repeat(4,1fr)}}
@media (min-height:520px){html[data-rot] .rack{grid-template-columns:repeat(4,1fr)}}   /* portrait-only: turned, the page's width is the glass's height */

/* Tiny: one line per exercise without the photo, one line per workout in History; logging sets stays full size */
body.d-tiny .thumb{display:none}
body.d-tiny .ex{column-gap:0}
body.d-tiny .ex-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.d-tiny .ex-meta{display:none}
body.d-tiny .sess-head{padding:8px 14px}
body.d-tiny .sess-head b{display:inline;font-size:calc(16px * var(--ts));margin-right:6px}
body.d-tiny .sess-head>span:first-child{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.d-tiny .sess-head>span:first-child>span{display:inline}
body.d-compact .sess-head{padding:10px 14px}
.brand .icon{width:36px;height:36px;border-radius:18px;display:grid;place-items:center;background:var(--sheet);border:1px solid var(--rule);color:var(--ink);flex:none;margin-left:6px}
.brand .icon svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
/* Settings sheet (scoped: the app already uses .seg, .chip and .row) */
#cfgsheet{position:fixed;inset:0;z-index:50;background:var(--paper);color:var(--ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;text-align:left}
#bpabout{position:fixed;inset:0;z-index:52;pointer-events:none}
#bpabout.open{pointer-events:auto}
.bp-dim{position:absolute;inset:0;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s}
#bpabout.open .bp-dim{opacity:1}
.bp-card{position:absolute;left:0;right:0;bottom:0;max-height:calc(86 * var(--pvh));overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--paper);color:var(--ink);border-top:1px solid var(--rule);border-radius:20px 20px 0 0;padding:18px 20px calc(var(--sab) + 28px);transform:translateY(102%);transition:transform .28s ease}
#bpabout.open .bp-card{transform:none}
.bp-top{display:flex;align-items:flex-start;gap:12px;margin-bottom:6px}
.bp-top .grow{flex:1;min-width:0}
.bp-kick{display:block;font:700 calc(11.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--signal)}
.bp-card h2{font:700 calc(24px * var(--ts))/1.15 var(--display);margin:4px 0 4px}
.bp-l{font:700 calc(12.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:20px 0 6px}
.bp-p{margin:0;font-size:calc(16px * var(--ts));line-height:1.45}
@media (prefers-reduced-motion: reduce){.bp-card,.bp-dim{transition:none}}
#cfgsheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#cfgsheet button{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;font-weight:inherit;cursor:pointer;text-align:inherit}
#cfgsheet .sh-head{position:sticky;top:0;z-index:2;background:var(--paper);display:flex;justify-content:space-between;align-items:center;padding:calc(var(--sat) + 14px) 18px 12px;border-bottom:1px solid var(--rule)}
#cfgsheet .sh-head h2{font:700 calc(24px * var(--ts))/1 var(--display);margin:0}
#cfgsheet .sh-body{padding:16px 18px calc(var(--sab) + 40px);max-width:680px;margin:0 auto}
#cfgsheet .link{color:var(--signal);font-weight:600;font-size:16px}
#cfgsheet .link.small{font-size:calc(14px * var(--ts))}
#cfgsheet .hint{font-size:calc(13px * var(--ts));color:var(--muted);margin:8px 2px 0}
#cfgsheet .muted{color:var(--muted)}
#cfgsheet .sec{display:block;font:700 calc(17px * var(--ts))/1.2 var(--display);color:var(--ink);margin:26px 0 6px}
#cfgsheet .srow{display:flex;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .grow{flex:1;min-width:0}
#cfgsheet .grow b{display:block;font-weight:600}
#cfgsheet .grow small{display:block;font-size:calc(13px * var(--ts));color:var(--ink-2)}
#cfgsheet .switch{width:46px;height:28px;border-radius:14px;background:var(--rule);position:relative;flex:none;transition:background .2s}
#cfgsheet .switch::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:11px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s}
#cfgsheet .switch.on{background:var(--signal)}
#cfgsheet .switch.on::after{transform:translateX(18px)}
#cfgsheet .sm{font-size:calc(13px * var(--ts));padding:6px 11px;border-radius:8px;border:1px solid var(--rule);background:var(--sheet);white-space:nowrap;flex:none}
#cfgsheet .danger{color:var(--danger)}
#cfgsheet .danger.armed{background:var(--danger);color:#fff;border-color:var(--danger)}
#cfgsheet .seg{display:flex;flex:none;gap:0;padding:0;border:1px solid var(--rule);border-radius:9px;overflow:hidden;background:var(--sheet)}
#cfgsheet .seg button{font-size:calc(12.5px * var(--ts));padding:6px 10px;color:var(--ink-2);white-space:nowrap}
#cfgsheet .seg button.on{background:var(--ink);color:var(--paper);font-weight:600}
#cfgsheet .seg.wide button{flex:1;text-align:center;padding:9px 4px;font-size:calc(13.5px * var(--ts))}
#cfgsheet .lk-row{margin:10px 0 14px}
#cfgsheet .lk-l{display:block;font-size:calc(13px * var(--ts));font-weight:600;color:var(--ink-2);margin-bottom:6px}
#cfgsheet .sws{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:3px 3px 2px}
#cfgsheet .sws::-webkit-scrollbar{display:none}
#cfgsheet .sw{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none}
#cfgsheet .sw .prev{position:relative;width:50px;height:50px;border-radius:13px;display:grid;place-items:center;border:1px solid rgba(127,127,127,.35);font:700 18px/1 var(--display)}
#cfgsheet .sw .prev i{position:absolute;right:6px;bottom:6px;width:9px;height:9px;border-radius:5px}
#cfgsheet .sw.on .prev{outline:2.5px solid var(--signal);outline-offset:2px}
#cfgsheet .sw small{font-size:12px;color:var(--ink-2)}
#cfgsheet .sw.on small{color:var(--ink);font-weight:600}
#cfgsheet .cfg{padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg.ch .cfg-h b::after{content:"";display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--signal);margin-left:7px;vertical-align:2px}
#cfgsheet .cfg-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#cfgsheet .cfg-h b{font-weight:600}
#cfgsheet .cfg small{display:block;font-size:calc(13px * var(--ts));margin-top:2px}
#cfgsheet .stepper{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}
#cfgsheet .stepper button{width:38px;height:36px;border-radius:9px;border:1px solid var(--rule);background:var(--sheet);font-size:20px;font-weight:600;text-align:center}
#cfgsheet .stepper button[disabled]{opacity:.35}
#cfgsheet .stepper input{width:86px;text-align:center;font:600 16px var(--sans);padding:7px 6px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}
#cfgsheet .stepper .unit{font-size:calc(14px * var(--ts));color:var(--ink-2);min-width:2.5em}
#cfgsheet .stepper .range{flex-basis:100%;font-size:calc(12px * var(--ts));color:var(--muted)}
#cfgsheet .cfgin.wide,#cfgsheet .cfgsel{display:block;width:100%;margin-top:8px;font:16px/1.45 var(--sans);padding:9px 11px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);-webkit-appearance:none;appearance:none}
#cfgsheet textarea.cfgsel{resize:none}
#cfgsheet .cfgin:focus,#cfgsheet .cfgsel:focus{outline:2px solid var(--signal);outline-offset:-1px}
#cfgsheet .cfg-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:18px}
/* Settings blueprint 1.1.0: sections are cards under small muted capitals */
#cfgsheet h3.sec{font:700 calc(12.5px * var(--ts, 1))/1.2 var(--sans, -apple-system, system-ui, sans-serif);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:28px 4px 8px}
#cfgsheet .grp{background:var(--sheet);border:1px solid var(--rule);border-radius:16px;padding:0 16px;overflow:hidden}
#cfgsheet .grp>*:last-child{border-bottom:0}
#cfgsheet .grp .lk-row{margin:0;padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg-foot{margin:10px 4px 0}
#cfgsheet .note{font-size:12.5px;color:var(--muted)}
#cfgsheet .srow.bp{width:100%;text-align:left}
#cfgsheet .chev{flex:none;color:var(--muted);font-size:calc(20px * var(--ts));line-height:1}
#cfgsheet input{-webkit-user-select:text;user-select:text}
/* Safe start-up (app-blueprints · recipe safe-startup): the placeholder until __boot, the stalled-start note, Settings › Start-up log */
.booting{display:flex;align-items:center;justify-content:center;gap:10px;padding:80px 20px;color:var(--muted);font-size:calc(14px * var(--ts))}
.booting.note{flex-direction:column;text-align:center;color:var(--ink-2);padding:60px 24px;border-left:0;margin:0}
.booting.note b{font-size:calc(18px * var(--ts));color:var(--ink)}
.booting.note pre,.startlog{max-width:100%;overflow:auto;text-align:left;font:12px/1.45 ui-monospace,Menlo,monospace;background:var(--sheet);border:1px solid var(--rule);border-radius:10px;padding:10px;color:var(--ink-2);white-space:pre-wrap;-webkit-user-select:text;user-select:text}
.startlog{margin:8px 0;max-height:260px}
.busy-dot{width:15px;height:15px;flex:none;border-radius:50%;border:2px solid var(--rule);border-top-color:var(--signal);animation:bdspin .8s linear infinite}
@keyframes bdspin{to{transform:rotate(360deg)}}
/* AI invitation (app-blueprints · ai-invitation): above Settings and the AI sheet, below the update sheet and the launch screen */
#usageask{background:var(--sheet);border:1px solid var(--rule);border-radius:18px;padding:14px 16px;margin:0 0 14px}
#usageask b{font-size:calc(16px * var(--ts))}
#usageask p{margin:6px 0 12px;color:var(--muted);font-size:calc(14px * var(--ts));line-height:1.4}
.uabtns{display:flex;gap:10px}
.uabtns button{flex:1}
#aiinv{position:fixed;inset:0;z-index:47;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45);animation:aiinvFade .25s ease both}
#aiinv.out{animation:aiinvFadeOut .24s ease both}
.aiinv-card{position:relative;width:100%;max-width:380px;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:24px;padding:26px 22px 16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:aiinvUp .5s cubic-bezier(.2,.9,.3,1.2) both}
#aiinv.out .aiinv-card{animation:aiinvDown .24s ease both}
.aiinv-spark{width:56px;height:56px;margin:-4px auto 10px;border-radius:18px;display:grid;place-items:center;font-size:calc(30px * var(--ts));color:var(--signal);background:var(--signal-wash);animation:aiinvTwinkle 2.4s ease-in-out .5s infinite}
#aiinv h2{margin:0 0 6px;font-family:var(--display);font-size:calc(23px * var(--ts));line-height:1.2;font-weight:800}
.aiinv-lead{margin:0 0 14px;color:var(--ink-2);font-size:calc(15px * var(--ts))}
.aiinv-perks{list-style:none;margin:0 0 14px;padding:0;text-align:left}
.aiinv-perks li{display:flex;gap:10px;align-items:center;padding:9px 12px;margin-bottom:6px;border-radius:12px;background:var(--signal-wash);font-size:calc(15px * var(--ts));font-weight:600;animation:aiinvPerk .4s ease both;animation-delay:calc(.25s + var(--i) * .09s)}
.aiinv-ico{flex:none;width:22px;text-align:center}
.aiinv-steps{margin:0 0 16px;padding-left:22px;text-align:left;color:var(--muted);font-size:calc(13px * var(--ts));line-height:1.6}
.aiinv-go{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:700 calc(17px * var(--ts)) var(--display);color:var(--sheet);background:var(--signal);animation:aiinvGlow 1.6s ease-in-out .9s 2}
.aiinv-go:focus{outline:none}
.aiinv-go:focus-visible{box-shadow:0 0 0 4px var(--signal-wash)}
.aiinv-row{display:flex;justify-content:space-between;gap:8px;margin-top:6px}
.aiinv-later,.aiinv-never{border:0;background:none;padding:12px 6px;color:var(--muted);font:600 calc(14px * var(--ts)) var(--sans, inherit)}
.aiinv-later{color:var(--ink-2)}
.aiinv-nudge{animation:aiinvGlow 1.2s ease-in-out 2}
@keyframes aiinvFade{from{opacity:0}to{opacity:1}}
@keyframes aiinvFadeOut{from{opacity:1}to{opacity:0}}
@keyframes aiinvUp{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}
@keyframes aiinvDown{to{opacity:0;transform:translateY(24px) scale(.97)}}
@keyframes aiinvPerk{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
@keyframes aiinvTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.12) rotate(12deg)}}
@keyframes aiinvGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 6px var(--signal-wash)}}
@media (prefers-reduced-motion:reduce){
  #aiinv,#aiinv.out,.aiinv-card,#aiinv.out .aiinv-card,.aiinv-perks li,.aiinv-spark,.aiinv-go,.aiinv-nudge{animation:none}
  #aiinv.out{opacity:0;transition:opacity .2s}
  .busy-dot{animation-duration:2.4s}
}
`;

// ---------------------------------------------------------------- run (app-blueprints · recipe safe-startup)
// A run marks itself as open while its window is on screen. A new run waits at most 1.5 s for an older
// window to close, then opens anyway: quick taps on the widget don't stack up copies.
const lockFm = FileManager.local();
const RUN_LOCK = lockFm.joinPath(lockFm.temporaryDirectory(), APP_ID + '-running');
let lockTimer = null;
const lockAge = () => { try { return lockFm.fileExists(RUN_LOCK) ? Date.now() - Number(lockFm.readString(RUN_LOCK)) : Infinity; } catch (e) { return Infinity; } };
const pause = ms => new Promise(r => Timer.schedule(ms, false, r));
async function waitForOtherWindow() { for (let waited = 0; lockAge() < 2500 && waited < 1500; waited += 300) await pause(300); }
function holdLock() {
  const beat = () => { try { lockFm.writeString(RUN_LOCK, String(Date.now())); } catch (e) {} };
  beat(); lockTimer = Timer.schedule(1000, true, beat);
}
function releaseLock() {
  if (lockTimer) { lockTimer.invalidate(); lockTimer = null; }
  try { if (lockFm.fileExists(RUN_LOCK)) lockFm.remove(RUN_LOCK); } catch (e) {}
}
// Talks to the page with a time limit, so a stuck page can't stall the app.
const ev = (js, ms = 20000) => Promise.race([wv.evaluateJavaScript(js, false), pause(ms).then(() => { throw new Error("the page didn't respond in " + ms / 1000 + " s"); })]);

async function bootApp(isClosed) {
  const t0 = Date.now();
  startLog(`Go2FGym ${VERSION}: reading data`);
  await loadData();
  startLog(`data read in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${history.sessions.length} workouts, ${lib.length} exercises${loadIssues.length ? "; missing: " + loadIssues.join(", ") : ""}${loadRepaired.length ? "; started fresh: " + loadRepaired.join(", ") : ""}`);
  if (isClosed()) return;
  aiMigrate(["go2fgym-openai-key"]);   // 1.5.x kept one OpenAI key under another name (app runs only; it saves only data that was read)
  await handOver();                    // the library in pieces, then window.__boot
  let seen = "";
  try { seen = await ev(`document.visibilityState + ", " + innerWidth + "x" + innerHeight`, 5000); } catch (e) { seen = String(e.message || e); }
  startLog(`screen ready in ${((Date.now() - t0) / 1000).toFixed(1)} s (page: ${seen})`);
  track("app_open", { layout: settings.density, theme: settings.theme, ai_key: !!aiKey(), unit: settings.unit });
  if (loadIssues.length) js(`HG.toast(${J("Some of your data is still coming from iCloud. Nothing will be saved until you reopen Go2FGym.")},true)`);
  else if (loadRepaired.length) js(`HG.toast(${J("Some of your data couldn't be read, so Go2FGym kept a copy and started it fresh.")},true)`);
  // Deferred work, once the first screen is drawn: the widget's snapshot, then updates (and the AI invitation), then the widget's icon.
  Timer.schedule(700, false, () => {
    if (isClosed() || !dataLoaded) return;
    widgetSave();
  });
  Timer.schedule(3500, false, () => {
    if (isClosed()) return;
    checkForUpdate().then((u) => {
      pendingUpdate = u;
      if (u && !isClosed()) return js(`window.__showUpdate(${J(u)})`);   // the sheet waits for the disclaimer on a first launch
    }).catch(() => {}).then(() => { if (!isClosed()) inviteIfDue(); });   // AI invitation: after the update check, never with an offer
  });
  Timer.schedule(6000, false, () => { widgetIcon(); });
}

async function main() {
  await waitForOtherWindow();
  wv = new WebView();
  // A page built before its window is on screen can stay blank on some iPhones (the page runs, nothing is drawn),
  // most often when opened from the widget. So: an empty dark window first, then the real page built inside it.
  await wv.loadHTML('<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#0E1116"></body></html>');
  const presented = wv.present(true);
  holdLock();
  await pause(300);                          // let the window finish appearing
  startLog("window on screen");
  await Promise.race([wv.loadHTML(buildHTML()), pause(15000)]);   // the launch screen, drawn on screen
  let closed = false;
  presented.then(() => { closed = true; releaseLock(); flushUsage(); }, () => { closed = true; releaseLock(); flushUsage(); });
  bootApp(() => closed).catch(e => {         // runs beside the window: closing it never waits on this
    startLog("start-up failed: " + (e.message || e));
    let log = "";
    try { log = FileManager.local().readString(LOG_PATH).split("\n").slice(-12).join("\n"); } catch (x) {}
    if (!closed) wv.evaluateJavaScript(`window.__bootNote("Go2FGym couldn't open", ${J(log)})`, false).catch(() => {});
  });
  // Instead of only awaiting the window: the page's messages are collected until it closes (see pump).
  while (!closed) {
    await pump(() => !closed);
    await pause(200);
  }
  await pump(() => false);                   // catch anything queued right before closing
  closed = true;
  releaseLock();
  // Nothing else to save: every change was saved when it was made, and write() skips data that was never read.
  widgetSave();                              // only when the data was read
}

// Settings are loaded first, before every branch (app, widget and Shortcuts runs all use the saved choices); data is read in each branch.
await loadSettings();
if (config.runsInWidget || config.runsInAccessoryWidget) {
  await loadData(true);
  await runWidget();             // never builds or presents a WebView, Alert or QuickLook
} else {
  await main();
}
Script.complete();
