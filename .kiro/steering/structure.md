# MyTukang: Structure

```
index.html          App shell, loads css/app.css and lib/app.js
sw.js               Service Worker (offline cache)
css/app.css         All styles (one small file)
pages/              One module per route, exports render(): string
  beranda.js  pesanan.js  profil.js
components/         Reusable view helpers, return HTML strings
  header.js  bottom-nav.js  tukang-card.js
lib/                Logic, no DOM markup
  app.js            Entry: registers SW, starts router
  router.js         Hash router
  store.js          localStorage / IndexedDB helpers
  config.js         Changeable constants (fees, ticket, escrow, warranty)
  format.js         esc(), rupiah(), decimal(), tanggal()
  i18n.js           t(), tr(), getLang/setLang
  i18n/id.js en.js  Translation dictionaries (same keys in both)
  theme.js          getTheme/toggleTheme, sets data-theme
data/               Local seed data (ES modules)
  tukang.js  toko.js  harga.js  libur.js
.kiro/steering/     product, tech, structure, design
.kiro/specs/        Specs (foundation)
STATUS.md           Done / Next / Decisions locked / Known bugs
```

## Conventions
- File names: lowercase, dashes. Indonesian for user copy, English for
  code identifiers (seed data field names are Indonesian where they are
  domain words, e.g. `tarifHarian`, `domisili`).
- All UI text lives in `lib/i18n/*.js`, never inline.
- Pages and components return strings; `lib/router.js` mounts them.
- New page = new file in `pages/` plus one line in the router table and
  in `sw.js` cache list. Add new text to BOTH i18n files.
  Do not add pages beyond the agreed scope.
- Update STATUS.md at the end of every session.
