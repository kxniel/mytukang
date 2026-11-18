# Foundation: Design

- `index.html` loads `css/app.css` and `lib/app.js` (ES module).
- `lib/router.js` maps `#/beranda`, `#/pesanan`, `#/profil` to
  `pages/*.js`. Each page exports `render()` returning an HTML string.
  Unknown hash falls back to Beranda.
- `components/bottom-nav.js` renders the nav and marks the active tab.
- `components/tukang-card.js` renders a compact tukang card.
- `lib/store.js` wraps localStorage (role, with try/catch for private mode).
- `lib/config.js` exports `FEES` etc. with `null` values: undecided.
  UI shows "Belum ditetapkan (SIMULASI)" when a value is null.
- `sw.js` precaches the shell (cache-first, network fallback) with a
  versioned cache name.
- Data modules are plain ES module exports; `Object.freeze` not required.
- Pages: Beranda (search intro and top tukang list from seed data),
  Pesanan (empty state), Profil (role switch SIMULASI, platform notice).
