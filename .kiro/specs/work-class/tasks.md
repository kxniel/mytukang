# Automatic Work Class (P5): Tasks

- [x] 1. `WORK_CLASS` rules in `lib/config.js` (A2, A3, B1-B3)
- [x] 2. `lib/work-class/classify.js`: duration, factors, heavy condition, whole-house rule, reasons (A1-A7, B1-B4, C1, D1, D2)
- [x] 3. `lib/work-class/inputs.js`: input from answers + AHSP estimate (total OH, all roles) or demo productivity (A4-A7, D4)
- [x] 4. `lib/work-class/lock.js`: sealed read-only view, `checkSave`, recalculation and confirmation entries, pending mismatch (E2-E5, F2-F4)
- [x] 5. `lib/posting.js`: `workClassFor`, `roomsOf` (whole house), meals gate from lib/work-class, publish stores class + history, guarded saves, legacy migration, `reportMismatch`, `seeMismatch`, `canContinue`; `lib/estimate.js` no longer returns a class (C2, E1-E5, F1-F4, G1, G2)
- [x] 6. Screens: `components/work-class.js`; review step card + summary row (`pages/post.js`); job page card, mismatch form (SIMULASI), old/new + changes, confirmations, history (`pages/posted.js`); Pesanan and Permintaan line; worker page blocks booking while a change is unseen (E1-E3, F1-F4)
- [x] 7. Copy in `lib/i18n/id.js` and `lib/i18n/en.js` (same keys); styles in `css/app.css` (tokens only); `sw.js` cache `v12` + new files
- [x] 8. Tests: `tests/work-class.test.mjs` (Properties 1-4, unit pins ringan / sedang / berat); smoke checks; guided-posting property updated for the removed demo class (H1-H3)
- [x] 9. Verify: `node --check`, `node --test`, smoke, headless browser at 390px (zero console messages; review and Pesanan for a mapped and an unmapped job; mismatch flow)
- [x] 10. Update STATUS.md; commit; open a pull request against main (do not merge)
