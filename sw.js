// Bump CACHE_VERSION whenever any cached file changes.
const CACHE_VERSION = "v9";
const CACHE = "mytukang-" + CACHE_VERSION;
const FILES = [
  "./", "index.html", "css/app.css",
  "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-700-normal.woff2", "fonts/plus-jakarta-sans-latin-700-normal.woff2",
  "lib/app.js", "lib/router.js", "lib/config.js", "lib/format.js", "lib/store.js", "lib/i18n.js", "lib/theme.js", "lib/tokens.js",
  "lib/contrast.js", "lib/auth.js", "lib/profile.js", "lib/booking.js", "lib/search.js", "lib/estimate.js", "lib/posting.js", "lib/photo.js", "lib/i18n/id.js", "lib/i18n/en.js",
  "pages/home.js", "pages/search.js", "pages/orders.js", "pages/chat.js", "pages/account.js", "pages/settings.js",
  "pages/worker.js", "pages/book.js", "pages/booking.js", "pages/post.js", "pages/posted.js", "pages/login.js",
  "components/header.js", "components/bottom-nav.js", "components/tukang-card.js", "components/tukang-profile.js",
  "components/homeowner-profile.js", "components/problem-grid.js", "components/post-art.js", "components/icons.js", "components/lucide.js", "components/halloween.js", "components/sheet.js",
  "data/tukang.js", "data/stores.js", "data/prices.js", "data/holidays.js", "data/account.js", "data/skills.js", "data/trades.js", "data/problems.js",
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

// Cache-first for the static shell. The app has no network data source yet
// (all data is local), so there is no network-first branch to add.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => caches.match("index.html")))
  );
});
