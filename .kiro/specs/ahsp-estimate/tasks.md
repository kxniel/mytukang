# AHSP Estimate Engine (P4): Tasks

- [x] 1. Data: `data/ahsp.js` loader; `pack` / `per` on `data/prices.js`; `PRICING` and `AHSP_GEOMETRY` in `lib/config.js`; `extras` (cornice, surface) on catalog jobs (A1, B3, C4, C5)
- [x] 2. `lib/pricing/map.js`: job + answers -> AHSP plan; material -> price map (A1-A3, B1-B4)
- [x] 3. `lib/pricing/wages.js`: wage bands with reasons, kenek clamp (C2, C3)
- [x] 4. `lib/pricing/engine.js`: labour per role, materials with packages, staleness, equipment, Harian + Borongan, transport, totals per tier and band; `estimateAhsp` (C1, C4-C10)
- [x] 5. `lib/pricing/traffic.js`: traffic light and band ranges (D1, D2)
- [x] 6. `lib/posting.js`: draft fields cornice / surface / ahspTier, design-step validation, `ahspFor`, `draftTotal`, publish snapshot (E1-E3)
- [x] 7. Screens: `components/ahsp-card.js`; summary step, design-step extras, team-step days, sticky total in `pages/post.js`; `pages/posted.js` and `pages/orders.js` summaries (E1-E4)
- [x] 8. Copy in `lib/i18n/id.js` and `lib/i18n/en.js` (same keys); styles in `css/app.css` (tokens only); `sw.js` cache `v11` + new files
- [x] 9. Tests: `tests/pricing.test.mjs` (5 properties, unit pins, worked example); smoke checks for the summary and job page (F1-F3)
- [x] 10. Verify: `node --check` on new files, `node --test`, smoke, headless browser (zero console errors, worked example on screen)
- [x] 11. Update STATUS.md (mapped jobs, "belum terverifikasi" list, decisions, known gaps); commit; open a pull request against main (do not merge)

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 Unmapped jobs: "price not yet verified", no booking (DB-01).
- [x] R2.2 Price ranges with city, sample date and source on every price screen (DB-06).
