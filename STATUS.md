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

## Next
- Real-browser check at 390px and 320px, including Service Worker offline reload.
- Tukang detail view and search/filter on Beranda (needs scope approval: not in shell).
- IndexedDB layer for orders and offline portfolio.
- Decide ticket/escrow/fee/warranty figures, then set them in `lib/config.js`.

## Decisions locked
- Stack: vanilla HTML/CSS/JS, ES modules, no build step, no framework, no npm
  dependency, hash routing, static hosting (GitHub Pages), Service Worker.
- Fee, ticket, escrow, warranty values live only in `lib/config.js` (currently `null`).
- Every simulation is labelled "SIMULASI" on screen.
- Quality over speed: polished, minimal, Meta-like design (see design.md).

## Known bugs
- Not verified in a real browser: the sandbox browser could not reach the local
  server. Only `node --check` and a Node render smoke test (stubbed DOM) were run.
- Holiday dates marked `perkiraan: true` (moon-based or 2027) must be checked
  against the official SKB.
