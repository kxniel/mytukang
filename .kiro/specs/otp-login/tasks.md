# OTP Login: Tasks

- [x] 1. Add `AUTH` constants to `lib/config.js` and `del()` to `lib/store.js` (Req 2, 5, 7)
- [x] 2. Add `data/account.js` with fictional per-role demo reputation (Req 6, 10)
- [x] 3. Create `lib/auth.js`: phone normalising, OTP request/resend/verify, 5-minute validity, 5-attempt lock, 12-month session, accounts, logout (Req 1-5, 7)
- [x] 4. Create `pages/login.js` (phone step and OTP step with `sim` line, never-share warning, countdown, errors, lock) (Req 1, 2, 5, 8, 10)
- [x] 5. Gate `lib/router.js` on the session; hide the nav when logged out; keep header toggles (Req 3, 4, 9)
- [x] 6. Create `components/mode-switch.js`; use it on Home and Profile; add Account (Logout) and per-role Reputation cards to Profile (Req 4, 6)
- [x] 7. Add all new UI text to `lib/i18n/id.js` and `lib/i18n/en.js` (same keys) and styles to `css/app.css` (Req 9, 11)
- [x] 8. Add new files to `sw.js`, bump cache to `v6`
- [x] 9. Extend `tests/smoke.mjs`: login gate, OTP line, warning, wrong-code lock, expiry, 12-month session, reopen, logout, mode switch, reputation, toggles on login
- [x] 10. Verify: `node --check` on every changed JS file, smoke test, real browser at 390px (no console errors, login → reload → still logged in). Result: `node --check` passed on 13 files; smoke test 65/65 OK; headless Chromium at 390px and 320px: 0 console messages, 0 page errors, 0 failed requests, no horizontal scroll, login → new tab → still logged in on Home with seeded tukang, lock survives reload, both themes and both languages work. Not checked: a physical phone, and the Service Worker (the test origin was not a secure context).
- [x] 11. Update STATUS.md and README, commit, open a pull request (do not merge)
