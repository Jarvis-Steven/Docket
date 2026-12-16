// Languages. All text for each language is in i18n/en.json, ta.json and hi.json.

const texts = {};

// Load all three before the app draws anything. They are small and work offline.
await Promise.all(["en", "ta", "hi"].map(async (code) => {
  try {
    texts[code] = await (await fetch(`i18n/${code}.json`)).json();
  } catch {
    texts[code] = {};
  }
}));

// The current language code.
export function getLang() {
  return localStorage.getItem("docket.lang") || "en";
}

// Changes the language and remembers it.
export function setLang(code) {
  localStorage.setItem("docket.lang", code);
}

// Text for a key in the current language. Falls back to English, then to the key.
export function t(key, vars = {}) {
  const text = texts[getLang()]?.[key] || texts.en?.[key] || key;
  return text.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);
}

// Picks the current language out of { en, ta, hi }.
export function pick(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[getLang()] || value.en || "";
}
