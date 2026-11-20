# Role Clarity: Tasks

- [ ] 1. `lib/store.js`: scoped keys, shared keys, physical key per role, `getAs` / `setAs`, one-time migration of legacy data (A1, A2, A5, A6)
- [ ] 2. Callers: router badges per role (`navBadges`), chat reader per role, Permintaan reads sample jobs only; `data/sample-jobs.js` + `samplePosts` / `buildPost` in `lib/posting.js` (A3, A7)
- [ ] 3. Tests: `tests/role-clarity.test.mjs` Properties 1-3 + migration, shared-key, badge and feed units (E1, E2)
- [ ] 4. Posting: one decision per screen (room / floor, schedule / time, access / location, meals / survey); repeated notes removed; summary step layered (`components/summary-card.js`) (B1, B2, B4)
- [ ] 5. Scope of Work layered (summary card + "Lihat rincian lengkap"); booking confirmation and order screen shortened; AHSP card detail behind "Rincian hitungan" (B3, B5, B6)
- [ ] 6. Plain language: default-view copy without AHSP / OH / escrow / coefficient / Bayesian; one-line explanations in detail layers; id + en same keys (C1-C4)
- [ ] 7. Mobile sizing in `css/app.css`: 4 px grid, 48 px hit areas, min-height instead of fixed heights on text, locked photo ratios, bottom clearance (D1-D6)
- [ ] 8. Gates + smoke: plain-language scan, 4 px grid, summary-only posting walk, role switch both ways; update the assertions that encoded the old behaviour (E3, E4)
- [ ] 9. Verify: `node --check`, `node --test`, smoke, headless browser at 360 / 390 / 412 px (no horizontal scroll, 48 px, 200% text), role switch both directions at 390 px in id + en, zero console errors (E5)
- [ ] 10. `sw.js` cache bump + new files; STATUS.md; commit; pull request against main (not merged) (E6)
