# STATUS

Last updated: 2026-11-18 (session P0 "foundation")

## Done
- Quick Spec `foundation` (`.kiro/specs/foundation/`: requirements, design, tasks).
- Steering: `.kiro/steering/{product,tech,structure,design}.md` (each under 80 lines).
  design.md has the quality bar, the "SIMULASI" rule and colour tokens for both themes.
- Repo structure: `pages/`, `components/`, `lib/`, `data/`, `css/`.
- Seed data: 12 tukang (team pair t03 + helper t04; "Pemula — Terverifikasi" beginner t12),
  3 stores, price list with economy/standard/premium tiers + `updatedAt`, holidays 2026-2027.
- App shell: hash router (`#/home`, `#/orders`, `#/profile`), bottom nav, Service Worker
  offline cache, role switch labelled SIMULASI.
- Light/dark theme: CSS variable tokens, header toggle, saved in localStorage, follows the
  phone setting by default, no flash on load.
- Bahasa Indonesia / English UI: `lib/i18n/{id,en}.js`, header toggle, saved in localStorage;
  all shell text and seed-data roles, skills and badge translated.
- Repo converted to English only (file names, identifiers, comments, docs, commits, PR).
- `.gitignore` (does not ignore `.kiro`).

## Next
- Real-browser check at 390px and 320px, including Service Worker offline reload.
- Tukang detail view and search/filter on Home (needs scope approval: not in the shell).
- IndexedDB layer for orders and the offline portfolio.
- Translate remaining data strings (store names, price items, holiday names, portfolio
  entries) when screens show them. Seed data text is English for now.
- Decide ticket/escrow/fee/warranty figures, then set them in `lib/config.js`.

## Decisions locked
- Stack: vanilla HTML/CSS/JS, ES modules, no build step, no framework, no npm dependency,
  hash routing, static hosting (GitHub Pages), Service Worker.
- Fee, ticket, escrow, warranty values live only in `lib/config.js` (currently `null`).
- Every simulation is labelled "SIMULASI" on screen ("SIMULATION" in English).
- Two themes (light/dark) and two UI languages (id/en) are mandatory for every screen;
  colours only via CSS variables, text only via `t()`.
- The repo is 100% English (code, docs, commits, PRs). Only end-user copy in
  `lib/i18n/id.js` is Indonesian. "tukang" is the only allowed loanword.
- Quality over speed: polished, minimal, Meta-like design (see design.md).

## Known bugs
- Not verified in a real browser: the sandbox browser could not reach the local server.
  Only `node --check` and a Node render smoke test (stubbed DOM: routes, theme and
  language toggles, id/en key parity) were run. Dark-mode contrast was chosen, not measured.
- Holidays marked `approximate: true` (moon-based or 2027) must be checked against the
  official joint decree (SKB).
