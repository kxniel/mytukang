# STATUS

Last updated: 2026-11-18 (spec "guided-posting"; before it session "midnight-violet" 1,
P2 "two-roles-profile", P1 "otp-login", P0 "foundation")

## Done
### Guided posting (`.kiro/specs/guided-posting/`)
- Tap the Home search bar, the Cari tab or any "Cari tukang" button: Cari opens
  with 8 everyday problems as big icon choices (leaking roof, wall needs
  painting, clogged drain, broken door, cracked wall, broken tiles, damaged
  ceiling, power not working; Indonesian copy in `lib/i18n/id.js`).
  Home's search bar is now a link bar; typed search stays on Cari
  below the choices and works as before.
- Steps (`#/post/<problem>?step=photo|measure|review`): photo of the work area
  (optional, shrunk to a 640px JPEG on the device), then only the measurements
  that matter for the problem (rooms, length x width or height, floors, number
  of points) as steppers, quick picks and 3 big floor buttons, each with an
  example picture and caption, and a live quantity line.
- Checkable summary: 7 tick lines (job type, size, scale estimate, duration,
  materials, wage range, total), `SIMULASI` tag, price date, "not a quote".
  Publish stays enabled and shows an inline error until every line is ticked.
  Changing a measurement clears the ticks of the lines that depend on it.
- Auto-save: every tap writes the draft (answers, ticks, photo, step). One draft
  per problem. Home and Cari show "Continue your job"; the problem opens at the
  saved step. A draft is deleted only after a confirmation sheet. Corrupt stored
  drafts are repaired on read.
- Publish: `#/posted/<id>` with pumpkin + ghost, the job summary and the
  matching tukang (by skill, nearest first) linked to the existing worker
  profile (`?post=` makes its back link return to the matches) and one button to
  the existing search for the same skill.
- Estimate (`lib/estimate.js`, pure): quantity, scale, crew, working days,
  materials from the seed price list (3 tiers), wage range from the matching
  seed tukang rates plus helpers, total low/mid/high. All demo constants live in
  `lib/config.js` (`POSTING`) and `data/problems.js`.
- No change to login, the design system or the 5-item nav. Two routes added
  (`post`, `posted`), both under the Cari tab. 14 Lucide icons added.
- `sw.js` cache `v9`. Tests: smoke 149/149; `node --test` 25/25.
- Browser QA (headless Chromium, real OTP login, real file upload): 222 checks
  at 390 and 320px, id and en, light and dark, Halloween off, Violet and Navy:
  zero console messages, no horizontal scroll, text weight >= 500 and opacity 1,
  body text 17px, tap targets >= 48px, one filled button per screen, draft
  restored in a freshly opened page.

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
  thread; AHSP estimate and work class (core flow gate 25 Nov).
- Guided posting follow-ups: send a published job to tukang as a request and
  quotes, list published jobs in Pesanan, edit or cancel a published job,
  start a booking from a post with its days and skill, photos in IndexedDB.
- Remaining Halloween animations: pull-to-refresh ghost, chat typing ghost,
  leaderboard crown/bat/ghost, "lost ghost" error and offline screen.
- Seeded real worker photos (self-hosted, free licence, fixed ratio,
  `object-fit: cover`). Initials avatars are the default until then.
- Public-holiday rate as a real figure per tukang (shown as "agreed separately").
- Move bookings from localStorage to IndexedDB (brief 5.4).
- Approve or change the decisions marked "needs approval" below.

## Decisions locked
- Guided posting: one draft per problem in `mytukang:postDrafts`, posts in
  `mytukang:posts`; the photo is a 640px JPEG data URL in localStorage (IndexedDB
  later). The summary needs every line ticked; the Publish button is never
  styled disabled (faded text is forbidden), it shows an inline error instead.
- Needs approval: guided-posting demo figures (productivity per day, scale
  limits 1 and 5 person-days, crew 1/2/3, +15% per extra floor, 3 m wall height)
  are proposals in `lib/config.js` and `data/problems.js`.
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
- Published jobs are only reachable right after publishing (`#/posted/<id>`);
  they are not listed in Pesanan yet.
- Guided-posting estimates use simple demo productivity figures, not AHSP; the
  price list has no timber, door hardware or gypsum board, so those problems
  show "some materials are not in the example price list".
- Home's search bar no longer takes typing (it opens Cari). Typed search is one
  tap away on Cari.
- Pressing Back from the success screen opens a new empty draft of that problem
  at the photo step, because the finished draft was deleted.
- The photo was tested with a generated JPEG; the real phone camera and gallery
  picker are not checked.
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

## Step 0 — Steering rewrite v1.3 (2026-11-18)
- Done: rewrote .kiro/steering/ (product.md, design.md, structure.md, tech.md) from Keputusan Final v1.0 (skill v1.3); archived .kiro/specs/guided-posting/ to .kiro/specs/archive/guided-posting-v1/ (superseded note on requirements.md).
- PR: https://github.com/kxniel/mytukang/pull/6 — steering verified by Admin: pending.
- Next: P3-revisi — only after Admin verifies the Step 0 steering PR.
- Decisions locked: Keputusan Final v1.0 + skill v1.3.

## Mockup redesign v2 (2026-11-18, branch `mockup/redesign-v2`)
- Done: `mockup/index.html` rebuilt (10 screens at 390px, pilot Beranda + Cari Tukang first) on the v2 design system: tinted cards + soft shadow without borders, new bottom nav, avatar-only header, one ID/EN toggle, sticky action bars, Halloween as a theme variant with 8 function-tied animations. `.kiro/steering/design.md` extended with the v2 rules (spacing, radius, elevation, type, component recipes, final Halloween plan, verification loop). No app code changed.
- Known gap: the sandbox had no external network, so the 5 reference screenshots, 4 Unsplash photos, 4 Illust Center PNGs and the SVG Repo crescent moon were NOT downloaded. Paths are wired (see `mockup/README.md` → Assets); drop the files in and they show without code changes. Only `cat-redeye.svg` (verbatim from the brief) is present.
- Next: add the missing assets and references, re-screenshot and compare against the references, then get Kaniel's sign-off before porting to the app.
