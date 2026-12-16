// Docket router + small helpers that all screens share.
// i18n.js, store.js, speak.js and engine.js belong to teammates. Until they are
// written, the helpers below use a simple fallback, so the app already runs.
import * as i18n from "./i18n.js";
import * as storeFile from "./store.js";
import * as speakFile from "./speak.js";
import * as engine from "./engine.js";
import { startSync } from "./sync.js";

// Returns translated text, or the English we pass in if the key does not exist yet.
export function tr(key, english, vars = {}) {
  let text = i18n.t ? i18n.t(key, vars) : english;
  if (!text || text === key) text = english;
  return text.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);
}

// Picks the current language out of { en, ta, hi }. Plain strings pass through.
export function pick(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[getLang()] || value.en || "";
}

// Current language code.
export function getLang() {
  return i18n.getLang ? i18n.getLang() : localStorage.getItem("docket.lang") || "en";
}

// Saves the chosen language.
export function setLang(code) {
  if (i18n.setLang) return i18n.setLang(code);
  localStorage.setItem("docket.lang", code);
}

// Reads a JSON value from localStorage.
function readJson(key, empty) {
  try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; }
}

// Saves a value to localStorage as JSON.
function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Uses store.js when it exists, otherwise saves straight to localStorage.
export const store = {
  getProfile: () => storeFile.getProfile ? storeFile.getProfile() : readJson("docket.profile", null),
  saveProfile: (p) => storeFile.saveProfile ? storeFile.saveProfile(p) : writeJson("docket.profile", p),
  getAnswers: () => storeFile.getAnswers ? storeFile.getAnswers() : readJson("docket.answers", {}),
  saveAnswer: (id, value) => storeFile.saveAnswer ? storeFile.saveAnswer(id, value)
    : writeJson("docket.answers", { ...readJson("docket.answers", {}), [id]: value }),
  getTicks: () => storeFile.getTicks ? storeFile.getTicks() : readJson("docket.ticks", {}),
  setTick: (id, done) => storeFile.setTick ? storeFile.setTick(id, done)
    : writeJson("docket.ticks", { ...readJson("docket.ticks", {}), [id]: done }),
  waitingToSync: () => storeFile.getQueue ? storeFile.getQueue().length : 0,
  // Card numbers (Aadhaar, PAN...) stay on the phone. They never go through store.js or sync.
  getCards: () => readJson("docket.cards", {}),
  saveCard: (id, value) => writeJson("docket.cards", { ...readJson("docket.cards", {}), [id]: value }),
  deleteAll: () => {
    localStorage.removeItem("docket.cards");
    if (storeFile.deleteAll) return storeFile.deleteAll();
    Object.keys(localStorage).filter((k) => k.startsWith("docket.")).forEach((k) => localStorage.removeItem(k));
  },
};

// Rules from engine.js, or null if Member B and C have not finished yet.
export async function getRules() {
  try { return engine.loadRules ? await engine.loadRules() : null; } catch { return null; }
}

// Paper ids that match the search text, using engine.js when it exists.
export function searchPapers(rules, text) {
  if (rules && engine.search) return engine.search(rules, text);
  return "no graduate certificate first graduate".includes(text.toLowerCase()) ? ["no_graduate_cert"] : [];
}

const sampleSteps = [
  { id: "nativity_cert", name: "Nativity certificate" },
  { id: "no_graduate_cert", name: "No Graduate certificate" },
  { id: "submit_tnea", name: "Submit at counselling" },
];

// Marks each step done, next or locked from the saved ticks.
function withStates(steps, ticks) {
  let foundNext = false;
  return steps.map((step) => {
    if (ticks[step.id]) return { ...step, state: "done" };
    if (foundNext) return { ...step, state: "locked" };
    foundNext = true;
    return { ...step, state: "next" };
  });
}

// Everything a screen needs to know about one paper. Home, Paper, Map and My papers
// all call this, so they always show the same steps and the same progress.
export async function getJourney(paperId = "no_graduate_cert") {
  const rules = await getRules();
  const paper = rules?.papers?.find((p) => p.id === paperId) || null;
  const sample = !paper || paper.sample;
  const raw = !paper ? withStates(sampleSteps, store.getTicks()) : engine.getSteps(rules, paperId, store.getTicks());
  const ask = tr("common.askEsevai", "Ask at your e-Sevai centre");
  const steps = raw.map((s) => ({ ...s, name: pick(s.name), where: pick(s.where) || ask }));
  return {
    id: paperId, paper, sample, steps,
    name: paper ? pick(paper.name) : "No Graduate certificate",
    purpose: paper ? pick(paper.purpose) : "Tuition fee concession",
    done: steps.filter((s) => s.state === "done").length,
    next: steps.find((s) => s.state === "next") || null,
  };
}

// Can this person apply for this paper? Asks the rules engine. Null if rules did not load.
export async function getEligibility(paperId) {
  const rules = await getRules();
  if (!rules) return null;
  const result = engine.evaluate(rules, store.getAnswers(), store.getTicks()).find((r) => r.paperId === paperId);
  if (!result) return null;
  const reasons = result.reasons.map((r) => ({ ...r, text: pick(rules.questions.find((q) => q.id === r.questionId)?.text) }));
  const hasRules = rules.papers.find((p) => p.id === paperId)?.conditions.length > 0;
  return { ...result, reasons, hasRules };
}

// Android Chrome sends this event. We keep it so our own tile can open the install box later.
let installEvent = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installEvent = event;
});

// True when Docket was opened from the phone's home screen.
export function isInstalled() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

// Opens the phone's install box, or explains how to do it by hand.
export async function installApp() {
  if (installEvent) {
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
  } else if (/iPhone|iPad/.test(navigator.userAgent)) {
    alert(tr("install.iphone", "In Safari, tap the Share button, then tap Add to Home Screen."));
  } else {
    alert(tr("install.android", "In Chrome, tap the three dots at the top, then tap Add to Home screen."));
  }
}

// The word shown for a step's state. Status is never colour alone.
export function statusChip(state) {
  if (state === "done") return `<span class="chip-done">${tr("status.done", "Done")}</span>`;
  if (state === "next") return `<span class="chip-next">${tr("status.next", "Do this next")}</span>`;
  return `<span class="chip-unknown">${tr("status.later", "Later")}</span>`;
}

// Reads text aloud.
export function speak(text) {
  if (speakFile.speak) return speakFile.speak(text);
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = { ta: "ta-IN", hi: "hi-IN", en: "en-IN" }[getLang()];
  speechSynthesis.speak(voice);
}

// Makes user-typed text safe to put inside HTML.
export function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// One inline SVG icon.
export function icon(paths, size = 22, stroke = 1.8) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 012-2h10"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  path: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 010 6H9a3 3 0 000 6h6.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/>',
};

// The topics on Home. `what` explains each one in plain words.
export const TOPICS = [
  { id: "education", name: "Education", what: "Papers for school and college", ready: true, icon: ICONS.cap },
  { id: "income", ready: true, name: "Income", what: "Papers about how much your family earns", icon: '<path d="M7 5h10M7 9h10M7 5c5 0 7 2 7 4s-2 4-7 4l6 6"/>' },
  { id: "community", ready: true, name: "Community", what: "Papers about which community you belong to", icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.5 3-5 6-5s6 1.5 6 5"/><path d="M15 14c3 0 6 1 6 4"/>' },
  { id: "residence", ready: true, name: "Residence", what: "Papers about where you live", icon: ICONS.home },
  { id: "farming", name: "Farming", what: "Papers about farm land and farm work", icon: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>' },
  { id: "jobs", name: "Jobs", what: "Papers you may need to apply for work", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 13h18"/>' },
  { id: "family", ready: true, name: "Family", what: "Papers about births, marriages and deaths", icon: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>' },
  { id: "health", name: "Health", what: "Papers about illness or disability", icon: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>' },
];

// One tappable list row: icon, title, a line that says what it does, chevron.
export function linkRow(href, paths, title, what) {
  return `<a class="item" href="${href}">
    <span class="item-icon">${icon(paths)}</span>
    <span class="item-text"><b>${title}</b><span>${what}</span></span>
    <span class="item-end">${icon(ICONS.chevron, 20)}</span>
  </a>`;
}

// The teal header. `back` is a link to go back to, `right` is optional HTML.
export function header({ back, title, sub, right = "", extra = "" }) {
  const backButton = back
    ? `<a class="head-btn" href="${back}">${icon(ICONS.back, 20)}${tr("common.back", "Back")}</a>` : "<span></span>";
  return `<header class="top-block">
    ${back || right ? `<div class="top-line">${backButton}${right}</div>` : ""}
    <div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
    ${extra}
  </header>`;
}

// The smiling paper character from the design.
export function mascot(width) {
  return `<svg width="${width}" height="${Math.round(width * 1.1)}" viewBox="0 0 100 110" aria-hidden="true" style="flex:none"><path d="M20 8h44l18 18v70a8 8 0 01-8 8H20a8 8 0 01-8-8V16a8 8 0 018-8z" fill="#fff" stroke="#1F2A37" stroke-width="4" stroke-linejoin="round"/><path d="M64 8v12a6 6 0 006 6h12" fill="#FFF1D6" stroke="#1F2A37" stroke-width="4" stroke-linejoin="round"/><ellipse cx="37" cy="48" rx="7" ry="9" fill="#1F2A37"/><ellipse cx="61" cy="48" rx="7" ry="9" fill="#1F2A37"/><circle cx="39.5" cy="44.5" r="2.6" fill="#fff"/><circle cx="63.5" cy="44.5" r="2.6" fill="#fff"/><circle cx="26" cy="62" r="5.5" fill="#FFB020"/><circle cx="72" cy="62" r="5.5" fill="#FFB020"/><path d="M41 63q8 8 16 0" fill="none" stroke="#1F2A37" stroke-width="4" stroke-linecap="round"/><path d="M26 82h30M26 91h20" stroke="#C9D6D3" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="88" r="10" fill="#0B6E63"/><path d="M65.5 88l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// Each route: the URL pattern, the file in screens/, and whether the bottom nav shows.
const routes = [
  { path: /^#\/lang$/, file: "lang", nav: false },
  { path: /^#\/signup\/(?<step>name|dob|place|phone|ready)$/, file: "signup", nav: false },
  { path: /^#\/signup\/(?<step>ask)\/(?<index>[0-2])$/, file: "signup", nav: false },
  { path: /^#\/home$/, file: "home", nav: true },
  { path: /^#\/topic\/(?<topicId>[\w-]+)$/, file: "topic", nav: true },
  { path: /^#\/paper\/(?<paperId>[\w-]+)$/, file: "paper", nav: false },
  { path: /^#\/map\/(?<paperId>[\w-]+)$/, file: "stepmap", nav: false },
  { path: /^#\/copy$/, file: "copy", nav: true },
  { path: /^#\/copy\/(?<blockId>[\w-]+)$/, file: "copy", nav: true },
  { path: /^#\/papers$/, file: "papers", nav: true },
  { path: /^#\/me$/, file: "me", nav: true },
];

// Shows or hides the bottom nav and highlights the current tab.
function updateNav(show) {
  const nav = document.querySelector(".bottom-nav");
  nav.hidden = !show;
  document.body.classList.toggle("has-nav", show);
  // A topic page belongs to the Home tab.
  const here = location.hash.startsWith("#/topic") ? "#/home" : location.hash;
  nav.querySelectorAll("a").forEach((link) => {
    link.classList.toggle("active", here.startsWith(link.getAttribute("href")));
    const label = link.querySelector("[data-i18n]");
    label.dataset.en ??= label.textContent;
    label.textContent = tr(label.dataset.i18n, label.dataset.en);
  });
}

let lastHash = "";

// Plays the short fade-in, but only when we moved to a different screen.
function animateScreen(container) {
  if (location.hash === lastHash) return;
  lastHash = location.hash;
  container.classList.remove("enter");
  void container.offsetWidth; // lets the browser restart the animation
  container.classList.add("enter");
}

// Finds the route for the current URL and draws that screen.
async function showScreen() {
  const route = routes.find((r) => r.path.test(location.hash));
  if (!route) { location.hash = store.getProfile() ? "#/home" : "#/lang"; return; }
  const container = document.getElementById("app");
  const params = { ...location.hash.match(route.path).groups };
  updateNav(route.nav);
  document.documentElement.lang = getLang();
  container.style.zoom = localStorage.getItem("docket.textSize") || "1";
  try {
    const screen = await import(`./screens/${route.file}.js`);
    if (!screen.render) throw new Error("no render() yet");
    await screen.render(container, params);
  } catch (error) {
    console.warn(route.file, error);
    container.innerHTML = `<div class="body"><h1>${esc(location.hash)}</h1><p>This screen is not built yet.</p></div>`;
  }
  animateScreen(container);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showScreen);
if (!store.getProfile() && !location.hash.startsWith("#/signup")) location.hash = "#/lang";
else if (!location.hash) location.hash = "#/home";
showScreen();
startSync();

// Home and My papers show the internet and sync state, so redraw them when it changes.
["online", "offline", "docket-sync"].forEach((name) => window.addEventListener(name, () => {
  if (["#/home", "#/papers"].includes(location.hash)) showScreen();
}));

// Turns on offline support. The app still works if the browser says no.
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
