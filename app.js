// Docket router + small helpers that all screens share.
// i18n.js, store.js, speak.js and engine.js belong to teammates. Until they are
// written, the helpers below use a simple fallback, so the app already runs.
import * as i18n from "./i18n.js";
import * as storeFile from "./store.js";
import * as speakFile from "./speak.js";
import * as engine from "./engine.js";

// Returns translated text, or the English we pass in if the key does not exist yet.
export function tr(key, english, vars = {}) {
  let text = i18n.t ? i18n.t(key, vars) : english;
  if (!text || text === key) text = english;
  return text.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);
}

// Picks the current language out of { en, ta, hi }.
export function pick(obj) {
  if (!obj) return "";
  return obj[getLang()] || obj.en || "";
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

// Uses store.js when it exists, otherwise saves straight to localStorage.
export const store = {
  getProfile: () => storeFile.getProfile ? storeFile.getProfile() : readJson("docket.profile", null),
  saveProfile: (p) => storeFile.saveProfile ? storeFile.saveProfile(p)
    : localStorage.setItem("docket.profile", JSON.stringify(p)),
  getAnswers: () => storeFile.getAnswers ? storeFile.getAnswers() : readJson("docket.answers", {}),
  saveAnswer: (id, value) => storeFile.saveAnswer ? storeFile.saveAnswer(id, value)
    : localStorage.setItem("docket.answers", JSON.stringify({ ...readJson("docket.answers", {}), [id]: value })),
  getTicks: () => storeFile.getTicks ? storeFile.getTicks() : readJson("docket.ticks", {}),
};

// Rules from engine.js, or null if Member B and C have not finished yet.
export async function getRules() {
  try { return engine.loadRules ? await engine.loadRules() : null; } catch { return null; }
}

// Ordered steps for a paper, or null if the engine is not ready.
export function getSteps(rules, paperId) {
  return rules && engine.getSteps ? engine.getSteps(rules, paperId, store.getTicks()) : null;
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
export function icon(paths, size = 24, stroke = 2.4) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h4"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/>',
};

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
  { path: /^#\/copy\/(?<paperId>[\w-]+)$/, file: "copy", nav: false },
  { path: /^#\/papers$/, file: "papers", nav: true },
  { path: /^#\/me$/, file: "me", nav: true },
];

// Shows or hides the bottom nav and highlights the current tab.
function updateNav(show) {
  const nav = document.querySelector(".bottom-nav");
  nav.hidden = !show;
  document.body.classList.toggle("has-nav", show);
  nav.querySelectorAll("a").forEach((link) => {
    link.classList.toggle("active", location.hash.startsWith(link.getAttribute("href")));
    const label = link.querySelector("[data-i18n]");
    label.dataset.en ??= label.textContent;
    label.textContent = tr(label.dataset.i18n, label.dataset.en);
  });
}

// Finds the route for the current URL and draws that screen.
async function showScreen() {
  const route = routes.find((r) => r.path.test(location.hash));
  if (!route) { location.hash = store.getProfile() ? "#/home" : "#/lang"; return; }
  const container = document.getElementById("app");
  const params = { ...location.hash.match(route.path).groups };
  updateNav(route.nav);
  document.documentElement.lang = getLang();
  try {
    const screen = await import(`./screens/${route.file}.js`);
    if (!screen.render) throw new Error("no render() yet");
    await screen.render(container, params);
  } catch (error) {
    console.warn(route.file, error);
    container.innerHTML = `<div class="body"><h1>${esc(location.hash)}</h1><p>This screen is not built yet.</p></div>`;
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showScreen);
if (!store.getProfile() && !location.hash.startsWith("#/signup")) location.hash = "#/lang";
else if (!location.hash) location.hash = "#/home";
showScreen();
