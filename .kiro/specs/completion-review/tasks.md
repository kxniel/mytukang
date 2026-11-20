# Completion, Handover and Double-Blind Review (P8): Tasks

- [x] 1. `ORDER` rules in `lib/config.js` (auto-release per work class 24/48/72 h, retention 10%, review 48 h, text limits, collusion cap) and `data/checklists.js` (B2, C4, D1, F2-F4, G2)
- [x] 2. Ledger kinds `balance` and `retention_release` in `lib/escrow/ledger.js` (C3-C4)
- [x] 3. `lib/completion.js`: checklist, start with before photos, submit, confirm, auto-release, retention, dispute, handover record, leaderboard inputs (A1-A2, B2-B4, C2-C5, D1-D3, E1-E2, G3-G4)
- [x] 4. `lib/review.js`: window, both reviews, reveal, visibility, facts, moderation, collusion cap, rating inputs (F1-F5, G1-G2)
- [x] 5. `lib/order.js`: deal.labour / deal.meals / ownerId / checklist at booking, sweep (auto-release, retention, reveal), storage wrappers; `lib/notify.js`; ratings into `lib/matching/inputs.js` via `matchCtx` (B4, D1, G1)
- [x] 6. Screens: `pages/complete.js`, `pages/review.js`, order screen and Pesanan links, router routes, scope card checklist (H1-H2)
- [x] 7. Copy in `lib/i18n/id.js` + `lib/i18n/en.js` (same keys); styles in `css/app.css`; `sw.js` cache `v15` + new files
- [x] 8. Tests: `tests/completion-review.test.mjs` (Properties 1-4, units); smoke: full flow; gates: new routes
- [x] 9. Verify: `node --check`, `node --test`, smoke, headless browser at 390px: the full flow in id and en, zero console errors
- [x] 10. Update STATUS.md; commit; open a pull request against main (do not merge)
- [x] 11. Correction round: class-based auto-release timer (C-01); mid-band cancellation 100% to the team, 90/10 with cap only for the late band and ghosting / arrival forfeits (B-12, B-13, B-15, A-19)
