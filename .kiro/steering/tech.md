# MyTukang: Tech (STACK LOCKED)

Do not change this without a bug that proves it wrong. Record any change
in STATUS.md under "Decisions locked".

## Stack
- Vanilla HTML + CSS + JavaScript (ES modules in the browser).
- No build step, no framework, no bundler, no npm dependency for the app.
- Hash routing: `#/beranda`, `#/pesanan`, `#/profil`.
- Static files served as-is (GitHub Pages). Use relative paths only,
  because the site is served from a sub-path.
- Service Worker (`sw.js`) caches the shell for offline use. Bump
  `CACHE_VERSION` when cached files change.
- Storage: localStorage for small state (role, session), IndexedDB for
  larger local data. No network calls to any backend.

## Rules
- Fast on cheap phones and weak signal: small files, no web fonts, no
  heavy images, no animation libraries.
- Escape all dynamic text before inserting into HTML (`lib/format.js: esc`).
- Money/fee/ticket/escrow/warranty numbers come from `lib/config.js`
  constants only. Never hard-code them in UI strings.
- Never add real payment, SMS/OTP sending or KTP verification.

## Checks
- `node --check <file>` on every changed `.js` file.
- Open at 390px width, console must show no errors.
- Local server for testing: `python3 -m http.server`.

## Git
- Commit `.kiro/` (it is submission evidence). `.gitignore` must not list it.
- Work on a branch, open a pull request.
