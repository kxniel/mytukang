# MyTukang: Tech (STACK LOCKED)

Do not change this without a bug that proves it wrong. Record any change
in STATUS.md under "Decisions locked".

## Language rule (absolute)
- The whole repo is English only: code, comments, file and variable
  names, steering, specs, STATUS.md, README, commit messages, PR titles
  and descriptions.
- The only Indonesian text allowed is end-user UI copy in
  `lib/i18n/id.js`. Proper nouns (people, places, institutions such as
  SKK, BPJS, SKB) and the language name "Bahasa Indonesia" are not
  translated. Seed data holds i18n keys, not Indonesian text.
- The app stays bilingual for end users (Bahasa Indonesia + English).
- "tukang" is the one allowed loanword (domain term, product name).

## Stack
- Vanilla HTML + CSS + JavaScript (ES modules in the browser).
- No build step, no framework, no bundler, no npm dependency for the app.
- Hash routing: `#/home`, `#/search`, `#/orders`, `#/chat`, `#/account`,
  `#/settings`, `#/worker/<id>`, `#/book/<id>`, `#/booking/<id>`,
  `#/post/<problem>?step=photo|measure|review` (guided posting) and
  `#/posted/<id>` (`#/profile` is an alias of `#/account`). The post routes
  highlight the Cari tab.
- Static files served as-is (GitHub Pages). Use relative paths only,
  because the site is served from a sub-path.
- Service Worker (`sw.js`) caches the shell for offline use. Bump
  `CACHE_VERSION` when cached files change.
- Theme: `lib/theme.js` sets `data-theme` (light/dark), `data-palette`
  (violet/navy/contrast) and `data-halloween` (on/off) on `<html>`; colours
  are CSS variables only (`lib/tokens.js` mirrors them for tests). A tiny
  inline script in `index.html` sets all three before first paint (no flash).
- i18n: `lib/i18n.js` with `t(key)`; dictionaries in `lib/i18n/id.js` and
  `lib/i18n/en.js` must have identical keys. Seed data holds i18n keys
  (role, skills, badge); translate at render time with `tr(prefix, key)`.
- Storage: localStorage for small state (role, theme, language), IndexedDB
  for larger local data. No network calls to any backend. Guided-posting
  drafts and posts live in localStorage (`postDrafts`, `posts`); the photo is
  shrunk to a small JPEG first (`lib/photo.js`).

## Rules
- Fast on cheap phones and weak signal: small files, no heavy images, no
  animation libraries. Fonts are self-hosted woff2 in `fonts/` (Plus Jakarta
  Sans 700, Inter 500/700, latin subset, ~61 KB, OFL); never a font CDN.
  Icons are Lucide, self-hosted in `components/lucide.js` (ISC).
- Escape all dynamic text before inserting into HTML (`lib/format.js: esc`).
- Money/fee/ticket/escrow/warranty numbers come from `lib/config.js`
  constants only. Never hard-code them in UI strings.
- Never add real payment, SMS/OTP sending or KTP verification.

## Checks
- `node --check <file>` on every changed `.js`/`.mjs` file.
- `node tests/smoke.mjs` (stubbed DOM; routes, toggles, key parity).
- `node --test` (tests/*.test.mjs: design gates + property tests, 100+
  seeded iterations each, tagged `// Feature: <spec>, Property N: <title>`).
- Open at 390px width, console must show no errors.
- Test both themes and both languages. Keys in id.js and en.js must match.
- Local server for testing: `python3 -m http.server`.

## Git
- Commit `.kiro/` (it is submission evidence). `.gitignore` must not list it.
- Work on a branch, open a pull request. English commit messages.
