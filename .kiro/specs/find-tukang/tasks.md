# Find a Tukang (P6): Tasks

- [x] 1. `MATCHING` rules in `lib/config.js` (B1-B5, E1, G3; proposals marked)
- [x] 2. Data: `data/places.js`; `base` on the 12 seeds; 10 new Bandung seeds t13-t22 (raw facts, one homecoming, one calendar lock); trade photos copied to `assets/photos/` (tukang-4 shrunk); demo homeowner in Babakan Ciparay (F1-F3, D1)
- [x] 3. `lib/matching/`: geo, calendar, risk, filter, inputs, score, rank, holiday, interest, index (A1-A7, B1-B5, C3, E1-E2, G3)
- [x] 4. `lib/availability.js`: homecoming counts as Libur until the return date (A4b)
- [x] 5. `lib/interest.js`: "Saya bisa" (once per job, 10 per day), "Tidak cocok" with a reason, simulated replies, context for pages (C1-C2, G2-G3, G5)
- [x] 6. `components/match-card.js` (mockup card, D1-D4) and the ranked list block
- [x] 7. Screens: Cari (`pages/search.js`, H1), job page (`pages/posted.js`, G4-G5, E1), Permintaan (`pages/requests.js`, G1-G3, C1), booking with job date + holiday rows (`pages/book.js`, `lib/booking.js`, A6, E1-E3), plate label on the worker profile
- [x] 8. Copy in `lib/i18n/id.js` + `lib/i18n/en.js` (same keys); styles in `css/app.css`; `sw.js` cache `v13` + new files
- [x] 9. Tests: `tests/find-tukang.test.mjs` (Properties 1-4, units); gate 8 allows the self-hosted tukang photos; smoke checks updated for the new matching
- [x] 10. Verify: `node --check`, `node --test`, smoke, headless browser at 390px (Cari and a job candidate list, id + en, light + dark, zero console errors, no horizontal scroll)
- [x] 11. Update STATUS.md; commit; open a pull request against main (do not merge)

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 Quality (rating - 1) / 4; FairPrice min(1, total / median); step table removed from config.
- [x] R2.2 "Disarankan" / "Recommended"; SIMULASI on the search screen.
