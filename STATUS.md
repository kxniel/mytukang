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
- `tests/smoke.mjs`: Node smoke test with a stubbed DOM (21 checks).

## Next
- Real-browser check at 390px and 320px (blocked, see Known bugs). Checklist below.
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
- NO real-browser verification yet. The sandbox browser cannot reach the sandbox server
  (connection refused on localhost and 127.0.0.1, file: URLs blocked, no Chrome installed
  and downloads are blocked). Only `node --check` and `node tests/smoke.mjs` ran.
- NO public preview exists. The repo is private (`visibility: private`) and the GitHub
  API returned HTTP 403 for both reading and creating a Pages site
  (`POST /repos/kxniel/mytukang/pages`). No Kiro preview link tool is available here.
  Steps to get one (needs a repo admin):
  1. Pages on a private repo needs a paid GitHub plan, and the site URL is public.
     Otherwise make the repo public, or upload the repo root to any static host.
  2. Settings > Pages > Source: "Deploy from a branch", branch `feat/foundation`, folder `/`.
  3. Open `https://kxniel.github.io/mytukang/` (relative paths work under the sub-path).
  Local alternative: `python3 -m http.server` in the repo root, then open
  `http://localhost:8000` in Chrome DevTools device mode.
  Checklist for the real check, at 390px and 320px:
  - No horizontal scrollbar (`document.documentElement.scrollWidth <= innerWidth`).
  - Console has no errors, including after a reload with the Service Worker active.
  - `#/home`, `#/orders`, `#/profile` render and the bottom nav marks the active tab.
  - Theme toggle switches light/dark and survives a reload; language toggle switches
    ID/EN and survives a reload; no flash of the wrong theme on load.
  - Offline: after one load, switch the network off and reload; the shell still opens.
- Dark-mode contrast was chosen from tokens, not measured.
- Holidays marked `approximate: true` (moon-based or 2027) must be checked against the
  official joint decree (SKB).
