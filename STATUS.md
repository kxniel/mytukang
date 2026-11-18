# STATUS

Last updated: 2026-11-18 (session P2 "two-roles-profile"; P1 "otp-login" and P0 "foundation" before it)

## Done
### P2 two-roles-profile (Feature Spec, Requirements-First: `.kiro/specs/two-roles-profile/`)
- Profile shows the active role's full profile; the "Cari Tukang / Jadi Tukang" switch is
  at the top (one tap). No new route; login flow, router, header and design.md unchanged.
- Tukang profile (`components/tukang-profile.js`): photo (initials placeholder, no image
  file), name, "Terverifikasi" badge, all skills as chips from the catalog (`data/skills.js`),
  work area, daily rate, hours, overtime rate, rating, leaderboard rank (`sim`), 5-step role
  ladder (Mandor / Kepala Tukang / Tukang / Setengah tukang / Kenek), regular kenek team
  (registered or not, one tap opens a registered member), verification path ("SKK
  Terverifikasi" / "Berpengalaman Terverifikasi", SKK optional), BPJS Ketenagakerjaan BPU
  (JKK+JKM) status (self-declared), offline portfolio with photo placeholders and confirmed
  references (masked fake numbers). A demo profile picker (`sim`) shows any seeded tukang.
- Homeowner profile (`components/homeowner-profile.js`): name, desa/kecamatan, city, job
  history, ratings given (average and per job). Seed `DEMO_HOMEOWNER` in `data/account.js`.
- "Pemula — Terverifikasi" is derived (`lib/profile.js isBeginner`): it disappears on Profile
  and on Home cards after 3 jobs rated 4★ or more (`BEGINNER` in `lib/config.js`). The
  beginner card can simulate a ★5 job and reset (both `sim`).
- Seed: team pair t03 Joko Santoso + t04 Eko Prasetyo (registered) + Wawan Saputra (not
  registered); Pemula t12 Fajar Nugroho, verified via the experienced path without SKK.
- `sw.js` cache bumped to `v7`. Smoke test extended to 101 checks. Steering `product.md`
  and `structure.md` updated for the new data model and files.
- Verified in headless Chromium at 390px and 320px after a real OTP login: no console
  messages, no page errors, no failed requests, no horizontal scroll; both themes, both
  languages.

### P1 otp-login (Feature Spec, Requirements-First: `.kiro/specs/otp-login/`)
- Simulated phone + OTP login (`lib/auth.js`, `pages/login.js`). Accepts Indonesian mobile
  numbers (08…, 62…, +62…). The OTP screen shows "SIMULASI — kode OTP demo: 123456"
  (English: "SIMULATION — demo OTP code: 123456") and warns never to share the code with
  anyone, including MyTukang staff. No SMS, WhatsApp or network call; no email or password.
- Code valid 5 minutes; 5 wrong codes lock entry for 5 minutes. The lock is stored in
  localStorage, so reload, resend or changing the number does not lift it.
- Session in localStorage (`mytukang:session`) for 12 months; reopening the app skips OTP.
  Logout (Profile) clears the session and shows login; local account data is kept.
- Router gate: with no session every hash shows login, bottom nav hidden; header language
  and theme toggles still work.
- One account, two roles: mode switch "Cari Tukang / Jadi Tukang" on Home and Profile;
  separate per-role reputation on Profile (seeded from `data/account.js`, labelled `sim`).
- Constants in `lib/config.js` (`AUTH`). New `--danger` status token for both themes.
  `sw.js` cache bumped to `v6`. Smoke test extended to 65 checks.
- Verified in headless Chromium at 390px and 320px: no console messages, no page errors,
  no failed requests, no horizontal scroll; login → new tab → still logged in.

### P0 foundation
- Quick Spec `foundation` (`.kiro/specs/foundation/`: requirements, design, tasks).
- Steering: `.kiro/steering/{product,tech,structure,design}.md` (each under 80 lines).
  design.md has the quality bar, the simulation-label rule and colour tokens for both themes.
- Repo structure: `pages/`, `components/`, `lib/`, `data/`, `css/`, `tests/`.
- Seed data: 12 tukang (team pair t03 + helper t04; "Beginner — Verified" beginner t12),
  3 stores, price list with economy/standard/premium tiers + `updatedAt`, holidays 2026-2027.
- Seed text is translated: cities, portfolio entries, store names/addresses/categories,
  price items/units/tiers and holiday names all use i18n keys with Indonesian text in
  `lib/i18n/id.js` and English text in `lib/i18n/en.js` (122 seed keys, parity tested).
- App shell: hash router (`#/home`, `#/orders`, `#/profile`), bottom nav, Service Worker
  offline cache, role switch labelled as a simulation.
- Light/dark theme (CSS variable tokens, header toggle, saved, no flash) and Bahasa
  Indonesia / English UI (header toggle, saved).
- Repo is English only. Leftover Indonesian outside `lib/i18n/id.js` removed: the
  `index.html` loading and noscript text and the nav labels in design.md are English.
- `.gitignore` (does not ignore `.kiro`).
- `tests/smoke.mjs`: Node smoke test with a stubbed DOM (26 checks).
- Independent 390px verification by the user in a real browser: no console errors, no
  failed requests, no horizontal scroll, `#/home`, `#/orders` and `#/profile` render, the
  bottom nav marks the active tab, dark mode and English work and persist in localStorage,
  and the shell opens offline. This closes Task 6 and Task 12 (no public preview was
  needed). Repository visibility and GitHub Pages were not changed.
- Fixed: tukang card skills showed a raw array (for example "['Renovasi total']"). Cause:
  35 skill entries in each dictionary had been written as stringified arrays. They are now
  plain text, so cards show "Renovasi total · Struktur · Pengawasan" (id) and
  "Full renovation · Structure · Supervision" (en). The smoke test now checks dictionary
  values for array markers and the rendered card text in both languages (it fails on the
  old dictionaries). Cache version bumped to `v5` so offline users get the fix.

## Next
- Check login and both profiles on a physical phone (headless Chromium only so far) and
  confirm the Service Worker caches the new `v7` files over HTTPS.
- Profile editing (skills from the catalog, hours, rates, team, BPJS status) and real photo
  storage in IndexedDB; the tukang role currently shows a seeded demo profile.
- Confirm the "good rating" threshold for the beginner rule (`BEGINNER.goodRating`, 4★ now).
- Optional: repeat the real-browser check at 320px (390px is verified).
- Tukang detail view and search/filter on Home (needs scope approval: not in the shell).
- IndexedDB layer for orders and the offline portfolio.
- Screens that show stores, prices, holidays and portfolio (none exist yet; the text is
  ready in both languages).
- Decide ticket/escrow/fee/warranty figures, then set them in `lib/config.js`.

## Decisions locked
- Stack: vanilla HTML/CSS/JS, ES modules, no build step, no framework, no npm dependency,
  hash routing, static hosting (GitHub Pages), Service Worker.
- Fee, ticket, escrow, warranty values live only in `lib/config.js` (currently `null`).
- Every simulation is labelled on screen with the `sim` label ("SIMULATION" in English).
- Two themes (light/dark) and two UI languages (id/en) are mandatory for every screen;
  colours only via CSS variables, text only via `t()`/`tr()`.
- The repo is 100% English. Only end-user copy in `lib/i18n/id.js` is Indonesian. Proper
  nouns (people, places, institutions) and "tukang" are allowed.
- Quality over speed: polished, minimal, Meta-like design (see design.md).
- Login: phone number + simulated OTP only (no email, no password, no real SMS). Demo code,
  validity, lock and session length live in `lib/config.js` `AUTH`.
- Session and OTP lock state live in localStorage (`mytukang:session`, `mytukang:otp`).
- Reputation is stored per role on the local account; one role never changes the other.
- P2: the homeowner reputation comes from the account (`reputation.homeowner`); the tukang
  reputation shown is the shown tukang profile's own rating (`statsFor`), so the page never
  shows two different tukang scores. `account.reputation.tukang` is kept but not displayed.
- Role ladder has 5 steps, ordered by skill: foreman > head_builder > builder >
  semi_skilled > helper (new id `semi_skilled`).
- SKK is never mandatory; the experienced path verifies a tukang equally.
- The beginner label is derived, never stored as removed: 3 jobs rated >= 4★ remove it.

## Known bugs
- Login state is per device and per browser (localStorage); clearing site data logs out.
  This is expected for the demo.
- Star "★" glyphs rendered as boxes in the headless test browser (missing font there, not
  an app bug; it existed before P1, and P2 uses more stars). Check on a real phone.
- Simulated beginner jobs (`mytukang:demoJobs`) are per browser; clearing site data resets them.
- 320px has not been checked in a real browser (390px was verified independently by the user).
- Dark-mode contrast was chosen from tokens, not measured.
- Holidays marked `approximate: true` (moon-based or 2027) must be checked against the
  official joint decree (SKB).
- Fixed this session: raw-array skills on tukang cards (see Done). Users who loaded an
  earlier build get the fix after the Service Worker updates to cache `v5` (one reload
  after reconnecting).
