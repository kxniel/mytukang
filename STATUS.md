# STATUS

Last updated: 2026-11-18 (session "midnight-violet" 1: brief Steps 0–2; before it
P2 "two-roles-profile", P1 "otp-login", P0 "foundation")

## Done
### Midnight Violet rebuild, session 1 (`.kiro/specs/midnight-violet/`)
- Step 0: `.kiro/steering/design.md` rewritten with the Midnight Violet system
  BEFORE any app code. Verified by reading the file back and grepping: all brief
  tokens present, zero retired tokens. `tech.md`, `structure.md`, `product.md`
  updated where they contradicted it (no-web-font rule, routes, files).
- The uncommitted draft branch `feat/modern-design-refresh` was not present in
  this sandbox (not local, not on GitHub), so there was nothing to discard.
  Nothing from it was used.
- Design system: tokens for Violet / Navy / High contrast × light / dark
  (`css/app.css`, mirrored in `lib/tokens.js`), measured contrast
  (`lib/contrast.js`). Plus Jakarta Sans 700 + Inter 500/700 self-hosted in
  `fonts/` (61 KB, OFL). Lucide v1.75.0 icons self-hosted (`components/lucide.js`,
  ISC). Weights ≥500, opacity 1, body 17px, h1 22px/700, pill buttons, cards
  with border + subtle shadow, 480px phone column on desktop.
- Navigation: 5 items Beranda · Cari · Pesanan · Chat · Akun with filled active
  icon, pill, primary label and an active-orders badge. `#/profile` now
  redirects to `#/account`.
- Settings (`#/settings`, from Akun): theme, display mode, language, Halloween
  toggle; saved on the device and applied before first paint.
- Halloween (`components/halloween.js`): pumpkin, ghost, black cat with red
  eyes, bat, cobweb, moon (dark only), thin black outline, no mascot. Placement
  per brief 3.4 (header pumpkin, Home bat + moon, empty Pesanan = all six,
  success pumpkin + peeking ghost, Settings cat, Login pumpkin). Animations:
  loading bounce (squash and stretch), empty-screen ghost float + tail swish +
  eye blink, success face lights up, rating stars as pumpkins. The toggle and
  `prefers-reduced-motion` turn them all off.
- Hero screens: Home (time-of-day greeting, search bar, 6 core trades, escrow
  explainer, nearby tukang), Worker profile (`#/worker/<id>`, sticky "Pesan
  tukang ini"), Booking confirmation (`#/book/<id>`, sticky "Ya, pesan") and
  the success screen (`#/booking/<id>`).
- Re-skinned with their logic kept: Login/OTP, Profile → Akun (role switch at
  the top with a confirmation sheet, logout sheet naming the account).
- Minimal tab destinations: Cari (words + trade chips), Pesanan (list +
  Halloween empty state), Chat (empty state, or one row per booking).
- Grey photo placeholder boxes removed (portfolio shows a photo count).
- `sw.js` cache `v8` (47 files incl. fonts). 140 KB JS, 24 KB CSS, 248 KB total.
- Tests: `node tests/smoke.mjs` 114/114; `node --test` 21/21 (13 gate tests +
  7 property tests, 200 seeded iterations each).
- Browser QA (headless Chromium, real OTP login): 109 + 192 screen audits at
  390 and 320px, light/dark, id/en, 3 themes, both roles, Halloween off. Zero
  console errors, no horizontal scroll, no element outside its card, no text
  below weight 500, below 12px or below opacity 1. The flows tested were role
  sheet, settings radios, Halloween toggle, search, booking, logout sheet and
  opening offline.

### Earlier sessions (summary)
- P2 two-roles-profile: homeowner and tukang profiles, role ladder, kenek team,
  verification paths (SKK optional), BPJS BPU status, offline portfolio,
  derived "Pemula — Terverifikasi" label.
- P1 otp-login: simulated phone + OTP (demo code 123456, 5-minute validity,
  5 wrong codes lock for 5 minutes), 12-month session, logout.
- P0 foundation: stack, steering, seed data (12 tukang, stores, prices,
  holidays), bilingual shell, Service Worker, smoke test.

## Next
- Reviewer: visual QA on a real 390px phone against the brief (screenshots of
  this session are in the PR description list). Merge only after that.
- Steps 3–4 (later sessions, Sonnet 5.5 against these tokens): worker-mode nav
  (Beranda · Permintaan · Pesanan · Penghasilan · Akun) and its screens; full
  search (filters, sort, radius), category detail, reviews list, date and slot
  picker, promo, live tracking, order tabs and detail, cancel/reschedule, chat
  thread; guided posting, AHSP estimate, work class (core flow gate 25 Nov).
- Remaining Halloween animations: pull-to-refresh ghost, chat typing ghost,
  leaderboard crown/bat/ghost, "lost ghost" error and offline screen.
- Seeded real worker photos (self-hosted, free licence, fixed ratio,
  `object-fit: cover`). Initials avatars are the default until then.
- Public-holiday rate as a real figure per tukang (shown as "agreed separately").
- Move bookings from localStorage to IndexedDB (brief 5.4).
- Approve or change the decisions marked "needs approval" below.

## Decisions locked
- Stack unchanged: vanilla HTML/CSS/JS, ES modules, no build step, no
  framework, no npm dependency for the app, hash routing, static hosting.
- Design source of truth: `.kiro/steering/design.md` (Midnight Violet). Green
  is never a brand colour. No mascot. Atkinson Hyperlegible rejected.
- Fonts and icons are self-hosted files in the repo. No CDN.
- Nav order Beranda · Cari · Pesanan · Chat · Akun; no centre FAB.
- Role switch lives in Akun with a confirmation sheet (was a one-tap switch on
  Home and Profile in P2; the brief wins).
- Theme, display mode and language moved from the header to Settings. The
  login screen keeps a language button because Settings needs a session.
- Needs approval: dark Violet button label is `#030712` (7.40:1). The brief's
  `#111827` on `#A78BFA` measures 6.52:1, which fails gate 6 (≥7:1).
- Needs approval: Navy and High contrast tints (not in the brief) are
  `#DBEAFE` / `#172554` and `#E5E7EB` / `#374151`.
- Needs approval: meta text is 15px where the brief lists both 14 and 15.
- Needs approval: booking holds 100% of the agreed total as the simulated
  deposit (`BOOKING.heldPercent`) and defaults to the next working day
  (no Sunday, no national holiday). The full refund applies if you cancel more
  than 24 hours before the start.
- Gate 13 reading: at most one filled button per screen. On Home and Search the
  search bar is the primary action, so those screens have no filled button.
- Repo is 100% English; Indonesian only in `lib/i18n/id.js` and proper nouns.
- Earlier locks still apply: fees/escrow/warranty in `lib/config.js`, `sim`
  label on every simulation, reputation per role, 5-step role ladder, SKK optional.

## Known bugs
- Worker mode still shows the customer nav. The worker nav is a later session.
- Chat rows open no thread yet, because the chat thread is a later screen.
- The booking date cannot be changed yet (no date/slot picker).
- Brief 5.4 asks for "one HTML file per main screen", but the locked
  architecture is one module per route in a single `index.html`. It was kept
  because the brief also forbids changing the file structure without a bug.
- `index.html` shows an English "Loading…" for a few milliseconds before the
  modules load, because no dictionary is available before JS runs.
- Muted text in dark mode is 5.78:1 on surface (AA, not AAA); it is used only
  for placeholders and small info, as the brief's token table specifies.
- Only checked in headless Chromium; a physical phone and a throttled 3G
  check are still open.
- Login state, bookings and preferences are per browser (localStorage).
- Holidays marked `approximate: true` must be checked against the official SKB.
