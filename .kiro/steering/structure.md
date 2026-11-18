# MyTukang: Structure

```
index.html          App shell, loads css/app.css and lib/app.js
sw.js               Service Worker (offline cache)
fonts/              Self-hosted woff2 fonts + OFL licences
css/app.css         All styles (one small file), CSS variable tokens
pages/              One module per route, exports render(route): string
  home.js search.js orders.js chat.js account.js settings.js
  worker.js (worker profile) book.js (booking confirmation)
  booking.js (booking confirmed)  login.js (gate, not a route)
  post.js (guided posting: photo, measure, review)  posted.js (published + matches)
components/         Reusable view helpers, return HTML strings
  header.js  bottom-nav.js (5 items)  tukang-card.js  sheet.js
  problem-grid.js (everyday-problem choices + draft card)  post-art.js (example pictures)
  icons.js + lucide.js (Lucide icons)  halloween.js (6 details)
  tukang-profile.js  homeowner-profile.js   Profile per role
lib/                Logic, no page markup
  app.js            Entry: registers SW, starts router
  router.js         Hash router, header and nav mounting
  auth.js           Simulated phone + OTP login, session
  profile.js        Two-role profile logic (beginner rule, rank, team)
  booking.js        Booking + simulated escrow (pure quote, next work day)
  search.js         Search, trade filter, nearby ranking (pure)
  estimate.js       Guided-posting estimate: size, scale, duration, materials, wage (pure)
  posting.js        Guided-posting drafts (auto-saved), publish, matching tukang
  photo.js          Shrinks the work-area photo for localStorage (browser only)
  tokens.js         Design tokens mirror; contrast.js  WCAG contrast
  store.js          localStorage / IndexedDB helpers
  config.js         Changeable constants (fees, ticket, escrow, warranty)
  format.js         esc(), rupiah(), decimal(), formatDate()
  i18n.js           t(), tr(), getLang/setLang
  i18n/id.js en.js  Translation dictionaries (same keys in both)
  theme.js          mode, palette, Halloween prefs; sets data-* on <html>
data/               Local seed data (ES modules)
  tukang.js  skills.js  trades.js  problems.js  account.js  stores.js  prices.js  holidays.js
.kiro/steering/     product, tech, structure, design
.kiro/specs/        Specs (foundation, otp-login, two-roles-profile, midnight-violet, guided-posting)
tests/smoke.mjs     Node smoke test (stubbed DOM): node tests/smoke.mjs
tests/*.test.mjs    node --test: design gates + property tests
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
