# STATUS

Last updated: 2026-11-18 (session P0 "foundation")

## Done
- Quick Spec `foundation` (`.kiro/specs/foundation/`: requirements, design, tasks).
- Steering: `.kiro/steering/{product,tech,structure,design}.md` (each under 80 lines).
  design.md includes the high quality bar and the "SIMULASI" rule.
- Repo structure: `pages/`, `components/`, `lib/`, `data/`, `css/`.
- Seed data: 12 tukang (team pair t03 + kenek t04; "Pemula — Terverifikasi" t12),
  3 stores, price list with Hemat/Standar/Premium + `updatedAt`, holidays 2026-2027.
- App shell: hash router, bottom nav (Beranda, Pesanan, Profil), Indonesian copy,
  Service Worker offline cache, role switch labelled SIMULASI.
- `.gitignore` (does not ignore `.kiro`).
- Light/dark theme: CSS variable tokens, header toggle, saved in localStorage,
  follows the phone setting by default, no flash on load.
- Bahasa Indonesia / English: `lib/i18n/{id,en}.js`, header toggle, saved in
  localStorage; all shell text and seed-data roles/skills translated.
- Steering files updated for both requirements.

## Next
- Real-browser check at 390px and 320px, including Service Worker offline reload.
- Tukang detail view and search/filter on Beranda (needs scope approval: not in shell).
- IndexedDB layer for orders and offline portfolio.
- Translate remaining data strings (store, price item, holiday names) when screens show them.
- Decide ticket/escrow/fee/warranty figures, then set them in `lib/config.js`.

## Decisions locked
- Stack: vanilla HTML/CSS/JS, ES modules, no build step, no framework, no npm
  dependency, hash routing, static hosting (GitHub Pages), Service Worker.
- Fee, ticket, escrow, warranty values live only in `lib/config.js` (currently `null`).
- Every simulation is labelled "SIMULASI" on screen.
- Two themes (light/dark) and two languages (id/en) are mandatory for every screen;
  colours only via CSS variables, text only via `t()`.
- Quality over speed: polished, minimal, Meta-like design (see design.md).

## Known bugs
- Not verified in a real browser: the sandbox browser could not reach the local
  server. Only `node --check` and a Node render smoke test (stubbed DOM: routes, theme and
  language toggles, id/en key parity) were run. Dark-mode contrast was chosen, not measured.
- Holiday dates marked `perkiraan: true` (moon-based or 2027) must be checked
  against the official SKB.
