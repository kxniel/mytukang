// Bump CACHE_VERSION whenever any cached file changes.
const CACHE_VERSION = "v7";
const CACHE = "mytukang-" + CACHE_VERSION;
const FILES = [
  "./", "index.html", "css/app.css",
  "lib/app.js", "lib/router.js", "lib/config.js", "lib/format.js", "lib/store.js", "lib/i18n.js", "lib/theme.js", "lib/auth.js", "lib/profile.js", "lib/i18n/id.js", "lib/i18n/en.js",
  "pages/home.js", "pages/orders.js", "pages/profile.js", "pages/login.js",
  "components/header.js", "components/bottom-nav.js", "components/tukang-card.js", "components/mode-switch.js", "components/tukang-profile.js", "components/homeowner-profile.js",
  "data/tukang.js", "data/stores.js", "data/prices.js", "data/holidays.js", "data/account.js", "data/skills.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => caches.match("index.html")))
  );
});
