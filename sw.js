// Service worker: keeps a copy of the whole app on the phone, so it opens with no internet.
const CACHE = "docket-v2";
const FILES = [
  "./", "index.html", "styles.css", "app.js", "engine.js", "store.js", "sync.js", "i18n.js", "speak.js",
  "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "data/rules.json", "i18n/en.json", "i18n/ta.json", "i18n/hi.json",
  "screens/lang.js", "screens/signup.js", "screens/home.js", "screens/topic.js", "screens/paper.js",
  "screens/stepmap.js", "screens/copy.js", "screens/papers.js", "screens/me.js",
];

// First visit: download every file and keep it.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

// New version: throw away the old copies.
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Every request: answer from the phone first (fast), and refresh the copy in the background.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(request);
    const fresh = fetch(request).then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    });
    if (saved) {
      event.waitUntil(fresh.catch(() => {}));
      return saved;
    }
    return fresh;
  }));
});
