# Guided Posting (revised, P3): Tasks

- [x] 1. Data: `data/catalog.js` (packages, jobs per trade and package, redirects, conditions, designs, rooms, windows, access, meals, tiers); `file` on `data/trades.js`; `POSTING` additions in `lib/config.js`; copy the final nav and trade icons to `assets/icons/` (A1–A6, B3)
- [x] 2. `lib/estimate.js`: `estimateJob` (quantity per basis, class, suggested team, duration per chosen team, per-material tiers, wage, totals) (A6, A10)
- [x] 3. `lib/posting.js`: draft v2 with sanitizer and auto-save, `stepsFor`, `stepError`, `renoOutcome`, `surveyReasons`, `photoRequired`, `boronganAllowed`, publish to `jobPosts`, survey status, `canBook`, `matchTukang` without Libur (A6–A15)
- [x] 4. `lib/availability.js` + `startWork` / `handover` in `lib/booking.js`; seed `seedStatus` on two tukang (C1–C5)
- [x] 5. Nav and header: `components/bottom-nav.js` (4 tabs per role, icons, indicator, badges), `components/header.js` (avatar to Akun), router tabs per role, `#/requests` route, CSS from the mockup with the corrected numbers (bar 64px, padding 6px, indicator 56x32, icon 24px); same numbers in `mockup/index.html` and `.kiro/steering/design.md` (B1–B8)
- [x] 6. Posting screens: `pages/post.js` (all steps), `pages/redirect.js`, `pages/posted.js` (status, survey card, matches), entry + draft card on Cari and Home (A1–A15)
- [x] 7. Orders lists published jobs with status; worker profile blocks booking while the job's survey is not done; booking detail start/handover simulation (A13, A14, C3)
- [x] 8. Availability UI: tukang Home status card with the Libur switch; homeowner Home "Tersedia Hari Ini" row; Requests page notice while Libur (C1–C5)
- [x] 9. Copy in `lib/i18n/id.js` and `lib/i18n/en.js` (same keys; remove unused v1 keys); styles in `css/app.css` (tokens only)
- [x] 10. `sw.js` cache `v10` + new files; steering `design.md` "Tersedia Hari Ini" wording (Aktif -> Tersedia, JK-04)
- [x] 11. Tests: update smoke, gates and property tests that encoded v1 behaviour; cover the new rules (redirects, reno referral, survey, Borongan gate, publish -> Orders, availability, 4-tab nav)
- [x] 12. Verify (result: `node --check` all JS; smoke 180/180; `node --test` 26/26; Playwright headless Chromium at 390 and 320px, light/dark/Halloween, id/en: zero console messages, full posting to Orders, 3 redirects, nav measured equal to the mockup, availability walk-through; not checked: a physical phone, throttled 3G): `node --check`, smoke, `node --test`, headless browser at 390px (light, dark, Halloween; id and en): no console errors, full posting to Orders, 3 redirects, nav against the mockup, availability states
- [x] 13. Update STATUS.md and README; commit; open a pull request (do not merge)

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 "Listrik mati" as the in-app Tier 2 emergency job (`pages/power-out.js`): PLN 123 guidance only when the cause is outside; diagnosis + repair inside; Tier 3 stays the directory.
- [x] R2.2 Unmapped jobs show "price not yet verified" and cannot be booked (DB-01).
