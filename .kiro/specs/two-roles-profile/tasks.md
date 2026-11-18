# Two Roles Profile: Tasks

- [x] 1. Add `data/skills.js` (catalog), `ROLE_LADDER` with `semi_skilled`, and the new tukang fields (areas, hours, overtime rate, team entries, portfolio photos, references, jobs) to `data/tukang.js`; add `DEMO_HOMEOWNER` to `data/account.js` (Req 1, 2, 4, 7, 9)
- [x] 2. Add `BEGINNER` to `lib/config.js`; create `lib/profile.js` (profile picker, demo jobs, stats, beginner rule, leaderboard rank, team) (Req 3, 5)
- [x] 3. Add `tf()` to `lib/i18n.js` and `formatTime()` to `lib/format.js`
- [x] 4. Create `components/tukang-profile.js` and `components/homeowner-profile.js` (Req 1, 2, 4, 5, 8, 9)
- [x] 5. Rework `pages/profile.js`: mode switch on top, role profile, per-role Reputation card; derive the beginner label on Home cards (`components/tukang-card.js`) (Req 1, 3, 5, 6)
- [x] 6. Add all new UI text to `lib/i18n/id.js` and `lib/i18n/en.js` (same keys) and styles to `css/app.css` (Req 10, 11)
- [x] 7. Add new files to `sw.js`, bump cache to `v7`; update steering `product.md` and `structure.md` for the new data model and files
- [x] 8. Extend `tests/smoke.mjs`: both profiles, multi-skill list, ladder, team pair, Pemula label and its automatic removal after 3 good jobs, verification path, BPJS, portfolio, references, reputation separation, toggles, login unchanged
- [x] 9. Verify: `node --check` on every changed JS file, smoke test, browser at 390px and 320px (no console errors, both profiles). Result: `node --check` passed on 15 of 15 changed JS files; smoke test 101/101 OK; headless Chromium 151 at 390px and 320px, after a real OTP login: 0 console messages, 0 page errors, 0 failed requests, no horizontal scroll; one tap switches roles; team pair (Joko → Eko via "View profile"); Pemula label removed after 3 simulated ★5 jobs and restored by reset; both themes and both languages. Not checked: a physical phone, and the Service Worker (the test origin was not a secure context).
- [x] 10. Update STATUS.md and README, commit, open a pull request (do not merge)
