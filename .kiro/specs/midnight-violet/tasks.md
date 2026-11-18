# Midnight Violet rebuild — tasks

## Session 1 (this PR)
- [x] 0. Rewrite `.kiro/steering/design.md`; verify by read + grep (zero retired tokens).
- [x] 1. Self-host fonts (`fonts/`) and Lucide icons (`components/lucide.js`) with licences.
- [x] 2. Tokens in CSS + `lib/tokens.js`; 3 themes × 2 modes; measured contrast.
- [x] 3. Theme, palette, Halloween prefs (`lib/theme.js`, pre-paint script).
- [x] 4. 5-item bottom nav with filled active icon, pill and orders badge.
- [x] 5. Halloween details, stage, peeking, animations, toggle.
- [x] 6. Hero: Home. 7. Hero: Worker profile. 8. Hero: Booking confirmation + success.
- [x] 9. Re-skin Login/OTP and Profile → Akun (role sheet, logout sheet), Settings.
- [x] 10. Minimal Cari, Pesanan (list + empty stage), Chat.
- [x] 11. i18n id + en for every new string.
- [x] 12. Tests: smoke updated, `tests/gates.test.mjs`, `tests/properties.test.mjs`.
- [x] 13. Browser QA at 390/320, light/dark, id/en, 3 themes, Halloween off.
- [x] 14. Steering (tech, structure, product), STATUS.md, PR.

## Later sessions (Steps 3–4)
- [ ] Worker-mode nav (Beranda · Permintaan · Pesanan · Penghasilan · Akun) and screens.
- [ ] Search filters/sort, category detail, reviews list, date & slot picker,
      promo, live tracking, order detail/tabs, cancel/reschedule, chat thread.
- [ ] Remaining animations: pull-to-refresh ghost, chat typing ghost,
      leaderboard crowns, lost-ghost error/offline screen.
- [ ] Seeded real worker photos (self-hosted, free licence).
