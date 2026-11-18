# STATUS

Last updated: 2026-11-18 (session P0 "foundation")

## Done
- Quick Spec `foundation` (`.kiro/specs/foundation/`: requirements, design, tasks).
- Steering: `.kiro/steering/{product,tech,structure,design}.md` (each under 80 lines).
  design.md has the quality bar, the simulation-label rule and colour tokens for both themes.
- Repo structure: `pages/`, `components/`, `lib/`, `data/`, `css/`, `tests/`.
- Seed data: 12 tukang (team pair t03 + helper t04; "Beginner — Verified" beginner t12),
  3 stores, price list with economy/standard/premium tiers + `updatedAt`, holidays 2026-2027.
- Seed text is translated: cities, portfolio entries, store names/addresses/categories,
  price items/units/tiers and holiday names all use i18n keys with Indonesian text in
  `lib/i18n/id.js` and English text in `lib/i18n/en.js` (122 seed keys, parity tested).
- App shell: hash router (`#/home`, `#/orders`, `#/profile`), bottom nav, Service Worker
  offline cache, role switch labelled as a simulation.
- Light/dark theme (CSS variable tokens, header toggle, saved, no flash) and Bahasa
  Indonesia / English UI (header toggle, saved).
- Repo is English only. Leftover Indonesian outside `lib/i18n/id.js` removed: the
  `index.html` loading and noscript text and the nav labels in design.md are English.
- `.gitignore` (does not ignore `.kiro`).
- `tests/smoke.mjs`: Node smoke test with a stubbed DOM (26 checks).
- Independent 390px verification by the user in a real browser: no console errors, no
  failed requests, no horizontal scroll, `#/home`, `#/orders` and `#/profile` render, the
  bottom nav marks the active tab, dark mode and English work and persist in localStorage,
  and the shell opens offline. This closes Task 6 and Task 12 (no public preview was
  needed). Repository visibility and GitHub Pages were not changed.
- Fixed: tukang card skills showed a raw array (for example "['Renovasi total']"). Cause:
  35 skill entries in each dictionary had been written as stringified arrays. They are now
  plain text, so cards show "Renovasi total · Struktur · Pengawasan" (id) and
  "Full renovation · Structure · Supervision" (en). The smoke test now checks dictionary
  values for array markers and the rendered card text in both languages (it fails on the
  old dictionaries). Cache version bumped to `v5` so offline users get the fix.

## Next
- Optional: repeat the real-browser check at 320px (390px is verified).
- Tukang detail view and search/filter on Home (needs scope approval: not in the shell).
- IndexedDB layer for orders and the offline portfolio.
- Screens that show stores, prices, holidays and portfolio (none exist yet; the text is
  ready in both languages).
- Decide ticket/escrow/fee/warranty figures, then set them in `lib/config.js`.

## Decisions locked
- Stack: vanilla HTML/CSS/JS, ES modules, no build step, no framework, no npm dependency,
  hash routing, static hosting (GitHub Pages), Service Worker.
- Fee, ticket, escrow, warranty values live only in `lib/config.js` (currently `null`).
- Every simulation is labelled on screen with the `sim` label ("SIMULATION" in English).
- Two themes (light/dark) and two UI languages (id/en) are mandatory for every screen;
  colours only via CSS variables, text only via `t()`/`tr()`.
- The repo is 100% English. Only end-user copy in `lib/i18n/id.js` is Indonesian. Proper
  nouns (people, places, institutions) and "tukang" are allowed.
- Quality over speed: polished, minimal, Meta-like design (see design.md).

## Known bugs
- 320px has not been checked in a real browser (390px was verified independently by the user).
- Dark-mode contrast was chosen from tokens, not measured.
- Holidays marked `approximate: true` (moon-based or 2027) must be checked against the
  official joint decree (SKB).
- Fixed this session: raw-array skills on tukang cards (see Done). Users who loaded an
  earlier build get the fix after the Service Worker updates to cache `v5` (one reload
  after reconnecting).
