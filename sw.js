// Bump CACHE_VERSION whenever any cached file changes.
const CACHE_VERSION = "v44";
const CACHE = "mytukang-" + CACHE_VERSION;
const FILES = [
  "./", "index.html", "css/app.css",
  "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-700-normal.woff2", "fonts/plus-jakarta-sans-latin-700-normal.woff2",
  "lib/app.js", "lib/router.js", "lib/session.js", "lib/config.js", "lib/format.js", "lib/store.js", "lib/i18n.js", "lib/theme.js", "lib/tokens.js",
  "lib/contrast.js", "lib/auth.js", "lib/account.js", "lib/profile.js", "lib/sides.js", "lib/identity.js", "lib/add-side.js", "lib/booking.js", "lib/search.js", "lib/estimate.js", "lib/posting.js", "lib/photo.js", "lib/availability.js", "lib/pricing/map.js", "lib/pricing/wages.js", "lib/pricing/engine.js", "lib/pricing/traffic.js", "lib/work-class/index.js", "lib/work-class/classify.js", "lib/work-class/inputs.js", "lib/work-class/lock.js", "lib/interest.js", "lib/matching/index.js", "lib/matching/filter.js", "lib/matching/inputs.js", "lib/matching/score.js", "lib/matching/rank.js", "lib/matching/calendar.js", "lib/matching/geo.js", "lib/matching/risk.js", "lib/matching/holiday.js", "lib/matching/interest.js", "lib/matching/job.js", "lib/escrow/index.js", "lib/escrow/states.js", "lib/escrow/ledger.js", "lib/escrow/deposit.js", "lib/escrow/cancel.js", "lib/escrow/stages.js", "lib/pricing/transport.js", "lib/borongan.js", "lib/materials.js", "lib/strikes.js", "lib/leaderboard.js", "lib/earnings.js", "lib/standing.js", "data/sample-history.js", "data/sample-earnings.js", "pages/leaderboard.js", "pages/earnings.js", "components/rank.js", "lib/scope.js", "lib/change-order.js", "lib/order.js", "lib/order-version.js", "pages/power-out.js", "pages/partners.js", "data/partners.js", "lib/chat.js", "lib/chat/filter.js", "lib/completion.js", "lib/review.js", "lib/notify.js", "lib/i18n/id.js", "lib/i18n/en.js",
  "pages/home.js", "pages/search.js", "pages/orders.js", "pages/chat.js", "pages/account.js", "pages/settings.js",
  "pages/worker.js", "pages/book.js", "pages/booking.js", "pages/escrow.js", "pages/complete.js", "pages/review.js", "pages/post.js", "pages/posted.js", "pages/redirect.js", "pages/requests.js", "pages/login.js",
  "components/header.js", "components/demo-panel.js", "components/radio-option.js", "components/house.js", "components/mini-house.js", "components/post-text.js", "components/bottom-nav.js", "components/tukang-profile.js",
  "components/homeowner-profile.js", "components/post-entry.js", "components/post-art.js", "components/icons.js", "components/lucide.js", "components/halloween.js", "components/sheet.js", "components/side-switch.js", "components/add-side-form.js", "components/strikes-view.js", "components/ahsp-card.js", "components/work-class.js", "components/match-card.js", "components/scope-card.js", "components/chat-message.js", "components/handover.js", "components/summary-card.js", "components/simbox.js", "components/trade-icon.js", "components/icon-shapes.js", "components/materials.js", "components/payout.js",
  "assets/mytukang-logo-light.svg", "assets/mytukang-logo-dark.svg", "assets/mytukang-mark.svg", "assets/flags/id.svg", "assets/flags/en.svg",
  "assets/icons/batu.svg", "assets/icons/cat.svg", "assets/icons/dark/batu.svg", "assets/icons/dark/beranda-outline.svg", "assets/icons/dark/beranda.svg", "assets/icons/dark/cari-tukang-outline.svg", "assets/icons/dark/cari-tukang.svg", "assets/icons/dark/cat.svg", "assets/icons/dark/chat-outline.svg", "assets/icons/dark/chat.svg", "assets/icons/dark/kayu.svg", "assets/icons/dark/keramik.svg", "assets/icons/dark/permintaan-outline.svg", "assets/icons/dark/permintaan.svg", "assets/icons/dark/pesanan-outline.svg", "assets/icons/dark/pesanan.svg", "assets/icons/dark/plafon.svg", "assets/icons/dark/serabutan.svg", "assets/icons/halloween/batu.svg", "assets/icons/halloween/beranda.svg", "assets/icons/halloween/cari-tukang.svg", "assets/icons/halloween/cat.svg", "assets/icons/halloween/chat.svg", "assets/icons/halloween/kayu.svg", "assets/icons/halloween/keramik.svg", "assets/icons/halloween/permintaan.svg", "assets/icons/halloween/pesanan.svg", "assets/icons/halloween/plafon.svg", "assets/icons/halloween/serabutan.svg", "assets/icons/kayu.svg", "assets/icons/keramik.svg", "assets/icons/plafon.svg", "assets/icons/serabutan.svg",
  "data/tukang.js", "data/stores.js", "data/prices.js", "data/holidays.js", "data/account.js", "data/skills.js", "data/trades.js", "data/catalog.js", "data/ahsp.js", "data/ahsp-se47-2026.json", "data/places.js", "data/checklists.js", "data/sample-jobs.js",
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

// Every module the router loads on demand is in FILES, so each route opens
// offline after the first visit (spec flow-simplification R6.3).
// Cache-first for the static shell. The app has no network data source yet
// (all data is local), so there is no network-first branch to add.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => caches.match("index.html")))
  );
});
