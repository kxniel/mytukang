# Flow Simplification (P11): Tasks

- [x] 1. Measure the JavaScript before any change (on disk; per route in the browser) and record it (R6.1)
- [x] 2. Surface glossary: `DETAIL_TERMS` + `SURFACE_TERMS` in `components/summary-card.js`, surface pass in `explainLayers`, seven `plain.*` keys id + en, UI wording per R3.4 (R3)
- [x] 3. Scope summary: three lines (what, total, finish) + one-tap detail on book, order and chat (R2)
- [x] 4. Booking confirmation: one decision; "Tawar harga" on its own offer screen (R1.2)
- [x] 5. Order screen: `decisionOf`, one decision card, "Pilihan lain" layer, one question per view in the approval (R1.3, R1.4)
- [x] 6. Money screen: decision card first, "Rincian uang" layer (R1.5)
- [x] 7. Chat: pinned Scope summary, repeated notes removed (R1.6)
- [x] 8. Mockup alignment walk: material-tier pictures, mockup README Stories line, SYSTEM.md nav wording, every other divergence listed (R5)
- [x] 9. Lazy loading: router page loaders + `lib/session.js`, i18n per language, `sw.js` precache + version bump, test harness `preload()`; measure after (R6)
- [x] 10. Tests: `tests/flow-simplification.test.mjs`, gate RC-1 update, browser matrix additions; update assertions that encoded the old layout and list them in STATUS.md (R1-R4)
- [x] 11. Verify: `node --check`, `node --test`, smoke, browser check at 360 / 390 / 412 (id + en, light + dark, zero console errors), role-switch walk, full core-flow regression (R4, R7)
- [x] 12. STATUS.md; commit; pull request against main (not merged) (R7.3)
