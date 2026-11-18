# MyTukang: Structure

```
index.html          App shell, loads css/app.css and lib/app.js
sw.js               Service Worker (offline cache)
css/app.css         All styles (one small file), CSS variable tokens
pages/              One module per route, exports render(): string
  home.js  orders.js  profile.js
components/         Reusable view helpers, return HTML strings
  header.js  bottom-nav.js  tukang-card.js  mode-switch.js
  tukang-profile.js  homeowner-profile.js   Profile per role
lib/                Logic, no page markup
  app.js            Entry: registers SW, starts router
  router.js         Hash router, header and nav mounting
  auth.js           Simulated phone + OTP login, session
  profile.js        Two-role profile logic (beginner rule, rank, team)
  store.js          localStorage / IndexedDB helpers
  config.js         Changeable constants (fees, ticket, escrow, warranty)
  format.js         esc(), rupiah(), decimal(), formatDate()
  i18n.js           t(), tr(), getLang/setLang
  i18n/id.js en.js  Translation dictionaries (same keys in both)
  theme.js          getTheme/toggleTheme, sets data-theme
data/               Local seed data (ES modules)
  tukang.js  skills.js  account.js  stores.js  prices.js  holidays.js
.kiro/steering/     product, tech, structure, design
.kiro/specs/        Specs (foundation, otp-login, two-roles-profile)
tests/smoke.mjs     Node smoke test (stubbed DOM): node tests/smoke.mjs
STATUS.md           Done / Next / Decisions locked / Known bugs
```

## Conventions
- Everything in the repo is English (see tech.md). File names are
  lowercase with dashes. Identifiers are English; "tukang" is the only
  allowed loanword.
- All UI text lives in `lib/i18n/*.js`, never inline.
- Pages and components return strings; `lib/router.js` mounts them.
- New page = new file in `pages/` plus one line in the router table and
  in the `sw.js` cache list. Add new text to BOTH i18n files.
  Do not add pages beyond the agreed scope.
- Update STATUS.md at the end of every session.
