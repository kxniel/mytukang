# STATUS

Last updated: 2026-11-22 (combined fix session 2, items A–J, branch `fix/combined-session-2`, draft PR, NOT merged; before it the palette + welcome face, branch `feat/palette-welcome-face`, PR open, not merged; before it the combined fix session for the owner decisions of 22 Nov 2026 and the audit findings, branch `fix/owner-decisions-audit-22nov`, draft PR, not merged; before it Direction C implementation "direction-c-implementation", all phases done, PR #34 finalised, not merged; before it design audit "design-audit"; before it P12 "p12-residuals"; before it P11 "flow-simplification"; before it checklist audit A1 "checklist-audit"; before it repair session R2 "repo-repair-r2" on P9 "leaderboard-escrow"; before it repair session R1 "steering-rebuild"; before it combined fix session "role-clarity"; before it P8 "completion-review"; before it P7 "booking-chat"; before it P6 "find-tukang"; before it P5 "work-class"; before it P4 "ahsp-estimate"; before it P3 "guided-posting" revised; before it "guided-posting" v1,
session "midnight-violet" 1, P2 "two-roles-profile", P1 "otp-login", P0 "foundation")

## Done
### Combined fix session 2 (owner brief of 22 Nov 2026, items A–J; branch `fix/combined-session-2`, draft PR, NOT merged; the owner approves first)
Starting state: main with K-18 to K-24 and the light wave K-03/K-04/K-07/K-08/K-11b, unchanged and still green. No number or text of Keputusan Final v1.1 changed; the Final file is not edited.
- A (K-01 + K-17, trimmed). Akun shows the own number masked as "+62 812-••••-1234" everywhere it was whole (identity head, the security row summary, the security page, the logout sheet; `lib/auth.js maskedPhone`). Akun dan keamanan now holds: the masked number with "Ganti nomor" (new number, then the demo OTP 123456 through the shared `components/simbox.js` notice; same validity, wrong-attempt count and lock as the login OTP; one phone number = one account, so a number that already has an account is refused); sessions and devices (this phone, logged in since, Keluar opens the existing logout sheet; SIMULASI); the worker side's NIK status (Terverifikasi / Belum lengkap, NIK kept only as its hash; `lib/sides.js nikStatus`); ONE notice "Keamanan lanjutan — segera hadir" naming username and password, PIN and biometrics, with no control in it; "Hapus akun" with its consequences from §3.16 / §3.29 (data and chats, chats kept only while a job or dispute is open, phone and NIK kept only as a hash, strikes stay with the identity, cannot be undone) and a confirmation sheet. The raw "Tetap masuk sampai …" date is gone (`account.until` deleted). No password or 2FA management, no staged KTP form. Change number keeps the account's stable id (`id` = its first phone): `lib/order.js ownerIdNow` and the demo sanction identity use it, so the E-22 pair cap and sanctions still see one homeowner after a number change. The new functions live in `lib/account.js` (not loaded on the login and Rumah routes).
- B (K-05, trimmed). The worker status card is the state tag, ONE switch (Saya libur) and ONE short sentence (`avail.explain.*` shortened; `avail.offSwitchText` and `avail.autoNote` deleted). The off-pending line replaces the sentence while it applies.
- C (K-09). On the pre-deposit order screen the sticky bar shows who still has to approve ("Menunggu persetujuan Anda dan Budi" / "… Anda" / "… {nama}"; the worker sees "Menunggu deposit dari pemilik rumah" once both approved) plus "Tombol bayar deposit muncul setelah kedua pihak setuju." The "Bayar deposit" button exists only after BOTH approvals (homeowner side). Presentation only (`pages/booking.js`); `lib/order.js` state machine unchanged; the money screen `#/escrow` is unchanged.
- D (K-10). "Tawar harga": under the wage field a live line "Per orang: Tukang Rp… · Kenek Rp…" that follows every keystroke; the typed number stays the TEAM wage and the split is the deal's own scaling (`lib/order.js teamSplit`, the same `scaleTo` the booking applies; kenek ratio kept, F-03/F-27). One-tukang direct bookings say the team is one tukang.
- E (K-11). Pattern fix in `css/app.css`: `.hrow` wraps and `.hrow>.grow` has a 10em basis, so a trailing tag, button or chevron moves under the text instead of squeezing it into a narrow column (all 59 uses, no per-screen edits). Glossary: on a screen with the Scope of Work layer (`data-layer="scope"`: scope screen, order detail, chat thread) `components/summary-card.js explainLayers` puts every explanation in ONE block "Arti istilah di layar ini" at the end of that layer; no box stacks through the chat or between the cards any more. Screens without a Scope layer keep the R3.2 placement.
- F (K-12, trimmed). Each sent "Saya bisa" is a card in Permintaan with its status: "Terkirim: Saya bisa · <time>", then exactly one end state on the card: Dipilih (with "Buka pesanan" to the order), Tidak dipilih, Sudah terisi, Ditutup (`lib/matching/interest.js interestState`, pure; `lib/interest.js interestsOf`). A job with a sent "Saya bisa" leaves the feed (it is on the card above). Demo panel (Beranda, worker side, SIMULASI): pick the outcome of the newest sent "Saya bisa"; Dipilih books that sample job's order with this tukang. No "seen by homeowner" layer, no interest summary page.
- G (K-14, trimmed). Leaderboard: ONE filter bar ("Kota: … ▾", "Keahlian: … ▾"), each a bottom sheet with a search box and grouped lists (cities by plate in the expansion order D, K, F, Z, B, H, AB, T with the viewer's own city pinned as "Kota Anda"; skills under the 6 trades, others under "Lainnya"); top-3 podium (2 · 1 · 3, seat 1 always the tallest); dense rows from rank 4 (rank, initials, name, jobs counted, ONE score); an empty seat reads "KOSONG" + "Syarat: 5 pekerjaan dari 3 pemilik dalam 90 hari"; "Cara skor dihitung" is a small link to a sheet (gate rule, five parts with weights, the 90-day / start-50 rule); each ranked tukang opens a sheet with the five parts and the profile link. The worker's own row is pinned in the sticky bar: the rank when ranked, else a progress bar toward E-22 (`lib/leaderboard.js gateShare`) with the plain progress line, or a link to the own board. The board still opens on the viewer's own city and skill. E-22 / E-25 unchanged. No Beranda FOMO strip, no movement arrows.
- H (K-15, trimmed). Pengaturan adds Notifikasi (Pesanan dan uang always on; Penilaian and the Chat count switchable, `lib/notify.js` prefs, the Chat tab badge follows it; SIMULASI: in-app only) and Data demo ("Mulai ulang data demo": every order, post, chat, interest and sample sanction cleared, the account starts as on its first login, session / appearance / language kept; "Hapus data di HP ini": everything this app stored is removed and you are logged out), each behind a confirmation sheet (`lib/store.js clearData`). No location or radius settings.
- J (K-13, owner decision 22 Nov 2026: MERGE). The worker Permintaan tab is removed; its content is the top of worker Beranda (Permintaan: direct bookings, then the sent "Saya bisa" cards; empty: one line), then the status card, then the job feed. Worker nav is 3 tabs Beranda / Pesanan / Chat; `#/requests` is an alias of `#/home`; the router no longer lists `pages/requests.js` as a route (home imports it; sw.js still precaches it); the `nav#nav.four` CSS and the briefcase glyph are gone. Keputusan §3.5 data and logic unchanged. The Final's "Worker Mode nav (4 tabs)" line is superseded by this owner decision (recorded here and in `.kiro/steering/design.md` / `structure.md`; the Final file is not edited).
- Tests changed because an owner decision of this brief changed the screen (testing.md doctrine; no test weakened): booking-chat Property 1 (K-09: button iff both approved, never disabled, waiting status iff the gate is open); design-audit R3 (K-01 masked number, the new security page); direction-c R19.3 (rewritten for the merged Beranda + K-12 states), R19 scope (waiting status, no dead button), R19 settings (Notifikasi + Data demo; the only buttons are the two Data demo actions), R19 leaderboard (rewritten for K-14), R19 empty states (Permintaan is a line on Beranda), R19 Permintaan and worker-home (Beranda order, slim card, feed heading h2), sw v43; flow-simplification R6 (20 lazy pages); gates Gate 3 (3 worker tabs), Gate 13 (gate open = 0 filled buttons, both approved = 1; worker Beranda tonal only); leaderboard-escrow screen unit (K-14 rows); owner-decisions A3 (3 nav icons); smoke: masked phone, logout sheet, tukang nav, order gate (3 checks), leaderboard filter bar. Browser tools: c-check and route-sizes drop `#/requests`; browser-check reads the Permintaan isolation on Beranda, accepts the waiting status in the bar check, and finds the board by `.lb-podium`. New: `tests/fix-session-2.test.mjs` (masking property, change number incl. lock and stable id, NIK status, delete account, restart / delete data, notification prefs, team split property, gate share property, glossary mode, bilingual keys) and the K-12 `interestState` unit in direction-c. `tests/stub-dom.mjs` localStorage gained `key()` / `length` (needed by `clearData`).
- Checks at the end: `node --check` on 161 files; `node --test` 271/271; smoke 300/300 exit 0; `tests/c-check.mjs` 107 routes, 2,692 views, 0 issues (8 states, id + en, 360/390/412 px, 200% pass); `tests/browser-check.mjs` 9,245 OK, ALL OK, zero console errors; extra scripted checks (not in the repo): the opened sheets and the change-number form at 360/412 px, id + en, Biru + Kostum Halloween, 100% and 200% text: no horizontal overflow; English mode on Beranda (worker), Akun, Akun dan keamanan, Pengaturan, both boards, the scope screen, the chat thread and Tawar harga shows no Indonesian string; interaction run: city search filters and shows "Tidak ada yang cocok", skill pick navigates, change number (same number refused, wrong code, success, stable id), notification pref, restart, delete account, delete data, the Dipilih outcome linking its order, no console errors.
- Sizes: `#/home` JS 590,858 B (ceiling 600,000; was 573,050 at the start of the session); login 256,181 B (was 246,824); css/app.css 53,263 B (51,617 at the start; still above the 50 KB budget of tech.md, as before this session).
- Screenshots (`docs/shots-c-app/`, 390 px, id, Biru + Kostum Halloween, both roles where the screen exists): every route of the app plus the new views (`home_interests`, `book_t13_offer`, `book_t13_team_offer` typed 300000, `leaderboard_short`, `leaderboard_{city,skill,how}-sheet`, `account_change-number`, `account_delete-sheet`, `settings_restart-sheet`, `nav_text200_{360,390}`), replacing the pre-palette `*-terang.png` files; `requests-*.png` removed (screen merged). Not refreshed: `welcome-out-*` and `side-choice-fresh-*` (entry flow untouched). Not checked: a real phone, throttled 3G.
- Next: owner review of the draft PR; then merge. Open from before: the median deviation (Q1), G-19 sub-jobs, review-SLA holidays.

### Palette (4 appearances) + welcome face (brief of 22 Nov 2026, branch `feat/palette-welcome-face`, PR open, NOT merged; the owner approves visuals first)
- Part A, palette: appearances `biru` (standard, listed first), `hijau`, `gelap` (blue night), `halloween` (dark violet), each with Kontras tinggi: 8 states. `lib/tokens.js` holds the sets (the CSS blocks are generated from it), `SWATCH` (Settings accent: #005BAA / #00AA13 / #5EB1EF / #8B5CF6) and `FIELD` (welcome gradients). A fresh install still opens in Kostum Halloween. Migration: a saved `terang` reads as and is rewritten to `biru` (`lib/store.js migrateAppearance`, `lib/theme.js`, the `index.html` pre-paint script); `gelap` and `halloween` keep their keys; the pre-C theme/palette keys now map to `biru` where they mapped to `terang`.
- Deviations from the brief's hex values, all for the accessibility floors (design.md precedence), listed in `lib/tokens.js` and the PR: Biru `--meta` #3E4E5E, `--edge` #708BA2; Hijau `--meta` #425349, `--edge` #6F9174, `--brand-text`/`--focus` #00680B; Halloween `--on-brand` #13092A; night Kontras tinggi `--warn-bg`/`--bad-bg` stay #3A2A06 / #3B1111 (the brief's light washes measure 1.11 / 1.18 under the light warn/bad text). `.link`, `.layer>summary` and `.step-btn` text now use `--brand-text` (Halloween `--brand` on `--sheet` is 4.02).
- House: Biru and Hijau share the day house; Gelap unchanged except its pins (`--pin` #152232, `--pin-text` #EAF3FB: the old values were the cream #F6EEE1); Halloween the violet-night palette of the brief, except the cat tokens, which keep the black cat (#17102A / #FF5A5A / #C4B5FD) because the brief also says the black Halloween cat stays (its listed --cat #E08A3C would make it ginger). The pumpkin body has its own `--hw-pumpkin` #F97316 (it used `--brand`).
- Part B, welcome face (`pages/login.js`, `components/house.js heroHouse`): the logged-out screen is the approved mockup structure. No header on it (router `page.bare`); its DEMO marker is in the small print. Masuk / Daftar are `#/home?entry=signin|signup` and open the unchanged phone + OTP steps (back link to the face; Daftar adds "Nomor baru akan dibuatkan akun."). "Coba demo" = `lib/auth.js startDemo` (demo number, homeowner side, no OTP). The fingerprint button only shows "Segera hadir — aplikasi masih beta." Bantuan opens the Account help strings (`acct.about`, `profile.aboutText`) in a sheet. New assets: `assets/mytukang-mark.svg`, `assets/flags/{id,en}.svg`; Lucide `headset`, `fingerprint`. sw v35.
- Measured white text on the welcome gradient (wordmark / headline): Biru 6.23, Hijau 3.07 (passes only the 3:1 large-text level), Gelap 14.28, Halloween 8.46. Not a c-check failure (text over a background image is skipped there), recorded here and in the PR for the owner.
- Checks: `node --check` on every changed file; `node --test` 259/259; smoke 300/300 exit 0; c-check 109 routes, 2,741 views, 0 issues (8 states, id + en, 360/390/412 px, 200% pass); browser-check 9,269 OK, ALL OK; `#/home` JS 557,324 B (ceiling 600,000); css/app.css 50,916 B (49.7 KiB; was 48,348). Screenshots: `docs/shots-c-app/welcome-out-{biru,hijau,gelap,halloween}.png`, `settings-homeowner-biru.png`, `home-homeowner-{biru,halloween}.png`; `login-out-*.png` removed (screen replaced). The other `*-terang.png` shots predate this palette and were not refreshed. Not checked: a real phone, throttled 3G.

### Combined fix session: owner decisions of 22 Nov 2026 (A1–A5) and audit findings (B1–B4, C) (branch `fix/owner-decisions-audit-22nov`, draft PR, not merged)
- A1 §3.29 ratified. Final (repo copy): the classification table is "ratified by the project owner on 22 Nov 2026"; S-19, S-21, S-22, S-23, S-25, S-30, S-33 are in the Service row, homeowner side; the "Not classified" row is deleted; the Status line records the 22 Nov 2026 amendment. `lib/strikes.js` (the one sanction computation): S-21, S-22, S-33 = 1 strike; S-25 = 2 strikes at once; S-19 = a warning + a record, 1 strike with chat evidence (`event.evidence`) or for a second report within 90 days; S-23 / S-30 = a warning, 1 strike when repeated / continued. Interpretation (recorded in the code): "repeated" / "continues" = an earlier event of the same code on the same side inside the 90-day window (S-04 decay). SideState gains `warnings`. S-21's B-13 money penalty stays with the cancellation flow; S-22's costs go via mediation (no new money code). The S-19 review trigger from the Homeowner Assessment (2× "tidak sopan" in 90 days) is a review, not a sanction event, and is not modelled.
- A2 no homeowner stars. The Penilaian Pemilik sub-page and the worker's Profil saya show the homeowner's fact record in the Final's AD-12 words ("Bayar tepat waktu 6 dari 6", "5 dari 6 pekerjaan terakhir menyediakan makan", "Membatalkan 0× dalam 90 hari"; a homeowner with no jobs: "Pemilik baru — belum ada riwayat"; Indonesian UI strings) from `ownerRecord` (`lib/review.js`, last 10 jobs, 90-day cancellations). The homeowner star seed is removed from `DEMO_REPUTATION`; the per-job facts live on `DEMO_HOMEOWNER.jobs`. Worker stars and the ratings the homeowner gave to tukang are unchanged.
- A3 nav labels at large text. `components/bottom-nav.js` reads the text scale from a hidden 16 px probe (ResizeObserver); from 105% the labels stack under the icons and their size is capped at 130% (`--tl-scale`, `!important` so it also holds against the 200% harness); icons stay 24 px; body text still reaches 200%. The browser check that flagged the sticking-out "Chat" label is replaced by: at 200% text every label is inside the viewport, the nav and its own tab, not truncated, scale ≤ 130%, icons 24 px, body text 2×, both roles, id + en, 360/390/412 px.
- A4 partner directory (§3.8): `#/partners` (`pages/partners.js`, `data/partners.js`), 5 example partners ("Mitra Contoh 1–5", Tier 3 electrical trades, Kota Bandung, example numbers (022) 0000-0101…0105), labelled exactly "SIMULASI — contoh tampilan, bukan mitra sungguhan"; a region without partners (Kab. Bandung chip) shows "Belum ada mitra di wilayah ini" + "Rencana dibuka: 1 Mar 2027" (an example date). The Tier 3 card of "Listrik mati" links to it. sw.js v34 precaches both files.
- A5 sizes (no byte-shaving): `#/home` JS 551,590 B after the S-14 / S-34 follow-up (551,347 B before it; ceiling 600,000; was 543,582); login 232,542 B; search 596,193; post 632,834; orders 661,657; chat 664,230; account 583,632; worker 542,442; requests (tukang) 519,180; earnings (tukang) 550,431 (`tests/route-sizes.mjs`). css/app.css 48,348 B (was 48,154: +194 B for the nav cap, the sticky-bar wrap, the empty house and the bat tokens, less the deleted `.hw-stage` rules and three unused keyframes).
- B1 the Scope of Work total: `.bar` wraps; the total never shrinks, a button that does not fit beside it goes to its own full-width row. At 360/390/412 px "Rp2.626.677" is fully readable (new browser check).
- B2 the header brand is the official "Atap M" lockup (`assets/mytukang-logo-light.svg`, the dark file in Gelap and Kostum Halloween), 125 × 40 px, replacing the Lucide house glyph. Rumah height unchanged (1,240 px).
- B3 the house bat: fill #2E1B10, two red #FF5A5A eyes, lavender #C4B5FD outline width 2 (was #0B0B0F, no eyes, #6B7280 width 1.2).
- B4 empty states: Pesanan, Chat and Search (homeowner) draw the house cropped as in mockup empty.html, door open, the house cat at the door; in Kostum Halloween the residents gather at the door (moon, cobweb, bat, the standard ghost, pumpkin, black cat). The worker side keeps its plain empty states (no house metaphor for the worker side, Direction C scope).
- C the standard ghost is on spec (white, two equal solid black oval eyes, no mouth, no outline) and now lives at the open door of the empty state; the peeking attic ghost has equal eyes and no outline; the dead `stage()` and its CSS are removed; the Halloween roof cat's outline is lavender #C4B5FD (was #CFC3B4).
- Tests changed because the Final or an owner decision changed (testing.md): direction-c R4 (table pending → ratified); direction-c R11.2 (S-22 is no longer unknown: the unknown-code case now uses S-08); design-audit R3.2, smoke "Profile shows … both role reputations", "reputation is stored per role", "tukang jobs never change homeowner reputation", "homeowner view after switching back" (homeowner stars → fact record, A2); direction-c R19 and gates Gate 9 (empty states now draw the house; residents only inside it, B4); gates Gate 9 CSS line (`.hw-stage` removed, C); flow-simplification R6 (21 lazy pages), direction-c R21 and two smoke checks (sw v34); the account seeds in c-check / route-sizes / shots (no homeowner stars). New: `tests/owner-decisions.test.mjs` (21 tests incl. a property test for the seven codes); browser-check nav-at-200% (12) and scope-total (6) checks; c-check and browser-check cover `#/partners` and `#/partners?city=kab_bandung`.
- Follow-up owner decision (22 Nov 2026): S-14 and S-34 follow §1.15, a warning first and 1 strike only on a repeat (the same "warn" effect as S-23 / S-30; repeat = the same code on the homeowner side within 90 days; for S-14 the Final's "same job or the next job within 90 days" is read as that window). Unit test in `tests/owner-decisions.test.mjs` (first = warning, repeat = strike, every further repeat = strike, a lapsed warning starts again, evidence does not skip the warning, worker side untouched, both codes). direction-c R11.2's three-strike restriction case uses S-24 instead of S-34 (a first S-34 is now a warning; test changed because the code now follows the Final). The demo panel's homeowner "service" simulator still writes S-34, so its first press is a warning and the second a strike, as §1.15 says. The partner directory opening date 1 Mar 2027 is accepted by the owner as the plan date.
- Checks at the end (re-run after the S-14 / S-34 follow-up): `node --check` on 159 files; `node --test` 251/251; smoke 296/296 exit 0; `tests/browser-check.mjs` 7,322 OK, 0 FAIL, ALL OK; `tests/c-check.mjs` 106 routes, 1,996 views, 0 issues (six appearance states, id + en, 360/390/412 px, 200% pass). Screenshots in `docs/shots-c-app/` (390 px, id, Terang + Kostum Halloween): 72 changed screens replaced, 36 byte-identical, new: partners (2 states × 2), empty_orders / empty_chat / empty_search, nav_text200 (360/390, both roles). Not checked: a real phone, throttled 3G.

### Direction C implementation (`.kiro/specs/direction-c-implementation/`, branch `feat/direction-c-implementation`, PR #34, finalised, not merged; still flagged draft because the sandbox cannot clear the flag)
- Spec in three stages (requirements, design, tasks), each approved by the owner. Phases P0–P6; each phase ends green and committed.
- P0: baseline recorded in `docs/baseline.md` (unit 162 / 161 pass before the Gate 2 scope fix, 162 / 162 after; smoke 296/296; browser check 3,801 OK; css/app.css 58,766 B; per-route JS per `tests/route-sizes.mjs`).
- P1: Keputusan Final §3.29 "Account sides and cross-side sanctions (ratified 21 Nov 2026)" added, plus the Status-line amendment; nothing else in the Final changed. Its sanction classification table is proposed by the implementation session, pending owner ratification. Seven codes are left unclassified for the owner (S-19, S-21, S-22, S-23, S-25, S-30, S-33).
- P1: `.kiro/steering/design.md` rewritten for Direction C (Midnight Violet, palettes, floating nav, the 24-screen list, the character placement table and the 8 animations deleted); `structure.md`, `testing.md` and `README.md` amended; "daftar sebagai" added to the banned words.
- Halloween default (owner decision 4.4, deliberate and reversible): a first run with no saved choice opens in Kostum Halloween; picking Terang or Gelap turns it off. This supersedes feature map §8.6 "Default OFF".
- Animation substitution (brief §2): the two animations are house pin press feedback and the attic ghost peek on the drawn house (Halloween only). They replace the feature map §5.2 ghost-peek/bat pair, because both residents live on the drawn house.
- Known deviation from the Final (owner decision Q1, not changed in this session): the rate light and "Tawar harga" bounds use a median computed from the seed tukang (`lib/order.js` medianTeamWage), while the Final sets the seed cell median at Rp140.000 (D-05, AD-06). Follow-up listed under Next.
- G-19 sub-jobs: still open, not addressed by this session.
- P2 (logic and data, current look kept): every seed dailyRate and rateMax is now at most Rp280.000 (Rp1.000 steps keep the former pay order; t20's dailyRate 340.000 was lowered too) and carries `rateUpdatedAt: "2026-11-20"`; the worker profile shows "Sumber tarif: profil tukang, data contoh · {date}" (Indonesian UI string) and an unverified tag after 30 days. Account sides (`lib/sides.js`): one account per phone with one or two sides; earlier accounts migrate to both sides; the demo number +62 812-0000-1234 enters the homeowner side first; the side-choice gate flag `ACCOUNT.sideGate` ships OFF until P4. The worker profile is the account's own profile by its own id; the t03 lookup fallback in `lib/profile.js` is removed. `lib/identity.js` stores the NIK only as an HMAC hash, with the one-NIK rule and a hash blocklist (no form yet). `lib/strikes.js sanctionsOf` computes both sides per §3.29 (classes, B-27 ladder, B-28 light strikes, B-21 / S-05 recovery built, B-17 / S-02 restriction with the S-03 review end, B-19 work during appeal, S-07 KTP). Chat sends as the current side; the simulated reply comes from the counterpart.
- P3 (shell, continuation session): six appearance token sets (`lib/tokens.js` TOKENS, mirrored in `css/app.css`, test-enforced by the rewritten design-audit R5; Terang and Kostum Halloween are the mockup values, Gelap and the three Kontras tinggi sets are new, all measured in `.kiro/steering/design.md`); `lib/theme.js` appearance model (one radio Terang / Gelap / Kostum Halloween + Kontras tinggi switch; first run = Kostum Halloween); legacy theme/palette/halloween keys migrate once in `lib/store.js migrateAppearance` and in the `index.html` pre-paint script; docked solid nav (owner 3 tabs Rumah / Pesanan / Chat, worker 4 tabs), shown on tab roots only; header without the pumpkin, DEMO is a real 48x48 button after login; `components/demo-panel.js` holds every demo control (tukang picker, sanction simulators, SIMULASI tukang approval, mediator actions, payout-failure toggle, ledger with keys, audit log, simulated replies, the worker-side demo thread), and no user route renders one; settings uses the one `components/radio-option.js`; chat BETA, every gradient and the frosted nav removed; type scale 28 / 16 body / 14 meta; sw v24. Old token names survive only as an alias block in `css/app.css` (removed when every screen is converted, P5).
- P4 group 4.1 (third session, 512e15e): Rumah is the Direction C house menu: `components/house.js` (the mockup's 358x360 cutaway house as decorative SVG; six HTML link pins positioned in percent, named exactly like the plain 2x3 list under it and in its order; `fitPins` hides the pins when text is 1.5x or larger or pins would touch, and the list stays; the ginger cat by day, the night residents in Kostum Halloween, the attic ghost peek and the pin press as the only two house animations, both off under reduced motion). Rumah now holds the greeting with the house's address, the search field (Cari has no tab), the draft card (removed from Cari), "Posting Paket", the "Listrik mati?" power-out entry, the availability row, the arrival line (3 sessions after a side switch, both Rumah and Beranda; sessions counted per tab via sessionStorage) and the footnote. The old hero (photo, gradient, the Gelap contrast failure), the Stories row, the protection card, the owner leaderboard card and the nearby list are gone from Rumah. Rumah at 390px, Terang, id, no draft card, no arrival line: 1,240px tall, pins shown, no overflow, zero console errors (Terang, Gelap, Kostum Halloween). The tiling pin sits 9px left of its mockup x (131 -> 122) so "Keramik" clears the "Batu" pin. Matching (`lib/matching/filter.js`) and booking (`lib/order.js`) now read `workerStanding` (the §3.29 standing incl. B-21 recovery and the B-19 appeal rule), not only the B-27 ladder; the demo panel's sanction events reach them.
- P4 group 4.2 (fourth session, 9b3e381): the side-choice gate is ON (`ACCOUNT.sideGate: true`). A logged-in account with no active side sees the side choice on every route ("Saya mencari tukang" / "Saya tukang", the mockup role.html copy with the owner decision 4.1 line "Sisi lain bisa ditambah kapan saja dari Akun."; Indonesian UI strings), drawn with the one radio-option component. "Saya tukang" creates the worker side with its OWN draft profile (`a-` + 8 hex; never listed). The drawn demo number skips the choice. The login shows the drawn house (no pins) and the mockup title "Tukang ke rumahmu"; a device that logged in before gets the returning layout ("Selamat datang lagi", the remembered side, no other-side button). The tests and the browser check now log in with the drawn demo number +62 812-0000-1234 (a fresh number would stop at the side choice); `tests/route-sizes.mjs` seeds the demo account.
- P4 group 4.3 (fourth session, 4111637): the Worker Mode job feed "Pekerjaan di dekatmu" is on Beranda (Keputusan §3.5), under the status row; Permintaan lists direct bookings of this tukang only; a draft worker profile sees a completion card instead of the feed. The earnings and rank cards are still on Beranda under the feed; feature map §4.3 moves them to Akun rows, which belongs to group 4.5 (the Akun index).
- Fifth session (21 Nov 2026): P4 groups 4.4 and 4.5, P5 and P6 done, each part committed green (2f6a4c6 … 5ab9e0b). PR #34 is finalised and NOT merged; its draft flag could not be cleared from the sandbox (GraphQL only), so the owner presses "Ready for review".
  - Group 4.4: pushed-screen header (back + title + DEMO; the page's back link moves into it); `components/mini-house.js` on every job surface; the Direction C shared component CSS; search (Final §3.5 empty-state copy, no "tidak ada"), worker profile with the booking sheet ("Pesan dengan tarif ini" / "Tawar harga" to the unchanged offer screen) and one profile component for both views; scope (`#/book`, pre-deposit `#/booking`); order detail (`#/booking`, `#/escrow` with "Rincian uang" open, 5-step money path); orders (Berjalan / Selesai / Batal, notification row); chat thread (SIMULASI filter note, no BETA, no resident); complete (PAID view).
  - Group 4.5: Akun index in design §10.6 order with "Tambah Mode Tukang" / "Tambah Mode Pemilik" (Indonesian UI strings); the guarded side switch ("Mode Tukang belum aktif, aktifkan?", Indonesian UI string) used by Akun and the arrival line; the add-side form (`lib/add-side.js`; NIK only as HMAC hash via `claimNik`, own profile `a-` + 8 hex, a first-login draft completed in place); the strikes screen "Aturan Kejujuran" (Indonesian UI string; ladder, dates with 90-day lapse, B-28 light strikes, B-21 recovery progress, SIMULASI appeal with the §3.3 work-during-appeal rule); Penilaian Pemilik as one row (fact-based summary, Final AD-12); earnings and rank moved from Beranda to Akun rows; settings, leaderboard and the list empty states. B-21: matching, booking and the strikes screen now read the same clean jobs (`cleanJobsOf`).
  - P5: posting first and last steps per the mockups; posting steps 2–18 are token-and-shell only (owner decision; listed in the PR); posted (summary in a closed layer, SIMULASI survey), redirect, chat list, Permintaan, worker Beranda feed per worker-home.html, earnings, power-out, review, complete states, sheets, login/OTP/returning and the OTP error and lock states, all with C components only. No screen was STOPPED. Photos removed (files deleted, data, sw precache; `assets/photos/PROVENANCE.md` updated). The pre-C alias token block is gone. sw v33.
  - P6: `tests/c-check.mjs` RUN: 102 routes, 1,922 views (both roles, id + en, six appearance states, 360/390/412 px, plus a 200% pass), 0 issues; Rumah 1,240 px (limit 1,240) at 390 px, Terang, id, no draft card, no arrival line. `tests/browser-check.mjs` RUN: 7,258 OK, 0 FAIL, ALL OK (its retired palette loop, Halloween placement and demo clicks rewritten). Screenshots of every route in `docs/shots-c-app/` (`tests/shots.mjs`, c-check `CC_SHOTS`).
  - Checks at the end: `node --test` 229/229; smoke 296/296 exit 0 (it now prints "smoke: 296 OK, 0 FAIL"); css/app.css 48,154 B (baseline 58,766 B). Per-route JS still above the P0 baseline (login 227,890 vs 195,624; #/home 543,582 vs 479,982; reasons in the PR: larger dictionaries for the new screens, the §3.29 sanctions code, the house, the worker feed on the shared home module).
  - Open after this session: the worker 4-tab nav "Chat" label sticks out about 6 px at 200% text (fixed nav, not counted as page overflow); the redirect partner directory has no 5 SIMULASI example partners (Final §3.8, pre-existing gap); danger confirmations use the plain button (no C danger button exists); the Penilaian Pemilik star average on the ratings sub-page (demo seed) contradicts Final AD-12 (flagged); `lib/store.js` legacy interest migration still uses `|| "t03"`; the review-SLA working days ignore public holidays.
- Session stopped after P4 group 4.3 (fourth session). NOT done: group 4.4 (search, worker profile with the booking sheet and "Tawar harga", scope, order detail, orders, chat, complete), group 4.5 (Akun index and sub-pages, switch guard and add-side form with the NIK hash, strikes screen, Penilaian Pemilik, settings, leaderboard, empty states, pushed-screen back + title header, the earnings/rank cards moving off Beranda), P5 and P6.
- Session stopped after P4 group 4.1 (third session). NOT done: P4 groups 4.2 (side-choice gate ON, login/OTP/returning), 4.3 (worker feed on Beranda, Permintaan direct bookings only), 4.4 (search, worker profile + booking sheet with "Tawar harga", scope, order detail, orders, chat, complete), 4.5 (account index and sub-pages, switch guard and add-side form, strikes screen, Penilaian Pemilik, settings, leaderboard, empty states, pushed-screen back + title header); P5 (undrawn screens, photo removal, alias block removal); P6 (tests/c-check.mjs not written, NOT RUN; browser-check rewrite; screenshots of every route; PR finalised and marked ready). Gate 4.2 needs the many test logins that use a fresh number (0812 0000 0000) to move to the demo number or choose a side.
- Session stopped after P3 (last green phase). NOT done: P4 drawn screens (the house menu and Rumah, side-choice gate, login/OTP/returning, worker feed on Beranda, search, worker profile with the booking sheet and "Tawar harga", posting first/last steps, scope, orders, order detail, chat, complete, account and sub-pages incl. the strikes screen, the add-side form and switch guard, leaderboard, worker home, empty states), P5 undrawn screens and photo removal, P6 (tests/c-check.mjs not written, NOT RUN; browser check rewrite; screenshots). The screens keep their pre-C markup, recoloured by the C tokens through the alias block (a STOPPED-style intermediate state, not the final conversion). The home hero (photo, white text on brand-text) is still present and fails the Gelap body-text floor until P4 removes it.
- Browser check after P3: RUN, not green. It passes 473 checks with 0 failures, then stops at the palette x mode loop (`setTheme` no longer exists), which encodes the retired design and is rewritten in P6 per the design §16.2 table.
- Known gaps from P2 (open): matching and booking still gate on the B-27 ladder only (`isBarred`), so B-21 recovery, B-19 appeals and cross-side states from `sanctionsOf` are not yet read by matching; the worker-side demo thread (`pages/chat.js seedWorkerThread`) has no trigger until the P3 demo panel exists; the review-SLA working days in `sanctionsOf` ignore public holidays; `lib/store.js` legacy interest migration still assigns legacy interest entries to t03 (data migration of old devices, not a profile lookup). Per-route JS grew by about 4.6 KB on login and about 15 KB on logged-in routes (mainly the sanctions code in `lib/strikes.js`, which the brief requires to live there); css/app.css unchanged at 58,766 B.
- Checks after P2: `node --test` 177/177; smoke 296/296 exit 0; browser check 3,801 OK, ALL OK. Checks after P3: `node --test` 182/182; smoke 296/296 exit 0. Checks after P4 group 4.1: `node --test` 188/188; smoke 296/296 exit 0. Checks after P4 group 4.3: `node --test` 191/191; smoke 296/296 exit 0; css/app.css 61,467 B (above the 58,766 B baseline: the house, list and row CSS, while the alias block and the pre-C screen rules remain until P5).
### Design audit (`.kiro/specs/design-audit/`, branch `feat/design-audit`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. Governing source:
  Keputusan Final v1.1; no Final number or rule changed; no content deleted (content moved behind labelled rows).
  The owner's mid-session criteria (24 screens / one main action, the 17 known mistakes, design.md measurable checks,
  surface glossary + §4.8 banned words) were added to the spec as R7.2, R8, R9.
- Task A, Akun index: `#/account` = role-switch card, identity card, ONE menu of labelled rows (icon, title, one-line
  summary, chevron): Pengaturan, [tukang: Penghasilan], Peringkat tukang, Riwayat pekerjaan, Rating yang saya berikan
  (homeowner), Reputasi saya, [tukang: Profil kerja], Tentang MyTukang, Akun & keamanan, Keluar (opens the existing
  logout sheet). Sub-pages `#/account/history | ratings | reputation | work | about | security` carry the unchanged
  profile parts (components split into exported parts; a unit test checks the old full output = the parts). Summaries
  come from the same data ("6 pekerjaan selesai", "rata-rata 4,7 dari 6 rating", "4,8 · 6 ulasan", palette · mode ·
  language). E-25 kept: the Peringkat row is a link to the separate board, no score on the profile.
  - Height at 390 x 844 (measured in Chromium): homeowner 2,656 px -> 1,165 px; tukang 3,670 px -> 1,316 px (id + en,
    all three palettes). Pengaturan row bottom at 576 / 662 px, nav top 758 px: inside the first viewport.
  - Decisions: in tukang mode "Rating yang saya berikan" is not shown (the tukang role gives fact-based Penilaian
    Pemilik per order, not stars; no such list exists, none invented). The tukang's work profile (demo picker, work,
    ladder, team, verification) is its own row "Profil kerja"; its portfolio + references are its Riwayat pekerjaan.
    Keluar is a neutral row (red is for problems only); the confirm in its sheet stays the existing danger button.
    The tukang index is 1,316 px, a little over the "roughly 1,300" target; the remaining height is the unchanged
    tukang head card (rating + rate grid).
- Task B, semantic tokens: every brand-coloured value is a palette token in `lib/tokens.js` (PALETTE: primary, tint,
  surface, raised, background, border, shadow tint, hero A/B/blob/sub, brand ink, icon fills; NAV: pill tint,
  indicator, active label, active icon) mirrored in the `css/app.css` token blocks. Violet keeps its exact old values.
  New Navy / High Contrast sets measured with `lib/contrast.js` (gate 6 now checks every palette x mode): text on
  surface >= 14.05, muted >= 6.11 (navy dark raised), nav label on indicator 8.56 / 9.43 / 9.86, hero text >= 8.98.
  - Category tiles and the active nav icon are drawn inline from the final files' geometry
    (`components/icon-shapes.js`) with token fills; a unit test re-reads every asset file and checks shapes and that
    the files' colours are the Violet tokens. Inactive nav icons stay the grey outline files.
  - Hero banner, Penghasilan hero, photo flag, search/scope shadows, palette swatches (now from `PALETTE`),
    theme-color meta: all from tokens. A unit test finds no violet literal in app CSS/JS/HTML outside the token blocks
    (favicon = logo mark and the logo SVGs excepted). The browser check reads computed colours of the hero, a tile
    icon, the nav indicator, active icon, active label and tile surface in 3 palettes x 2 modes and finds 3 different
    looks per mode, each equal to its tokens.
  - Fixed on the way: Halloween tile icons on a light surface were invisible (their tint fill on the tint circle, also
    on main); light tiles now use `--hw-tile-1` = primary.
- Task C, Halloween: hero turns to night colours (palette hero tone to black) with a pumpkin-orange harvest-moon glow
  behind the photo; characters in the hero: the cobweb + one bat under the link. Placement rules checked on every
  route in the browser (both roles, light + dark, id + en, 360 / 390 / 412): no character over text, links, buttons,
  inputs, prices, warnings, avatars or photos; none at the top edge; <= 2 per region. Defects found and fixed: the
  empty stage drew all 6 characters in one block (now ghost + cobweb; every character keeps a home: header pumpkin,
  Beranda bat + moon, Cari cat); ratings turned into 5 pumpkins per row (30 in one card), now always stars; the
  wide characters had square boxes reaching over text (Settings cat at 360 px), now sized to their drawing; the chat
  ghost hung over the thread, now it peeks from a 16 px lip inside the composer. Halloween off: zero `.hw` nodes,
  no Halloween icon or shape, no seasonal hero, on every route (browser + unit).
- Task D, density walk (390 x 844, both roles; heights before this session unless stated):
  - Index treatment given: Akun (both roles), above.
  - Stays, with the reason: Beranda homeowner 2,509 px (a discovery feed in grouped sections; one main action, the
    search bar); Cari 2,505 px (one result list, max 5 by E-10, filters on top); Leaderboard 1,957 / 1,635 px (one board
    with its per-row detail layers); tukang profile `#/worker` 1,913 px (the decision page before booking, grouped
    cards + the sticky "Pesan" bar, the Airbnb listing pattern); Penghasilan 1,514 px (one calendar + its job list, one
    data list); Pengaturan 1,295 px (it IS the overflow screen; 4 grouped fieldsets, frequent choice first); power-out
    1,159 px; Profil kerja sub-page 1,772 px (grouped cards, one tap behind the index); posting steps (one question
    per step); order / money / chat screens (already one decision + closed layers since P11); Pesanan, Chat lists,
    Permintaan (short lists).
  - 17-mistake assessment, still found in the app (not fixed here; feature work):
    - (13) ratings without the completed-job count: Beranda "Tukang di sekitar Anda" cards and the `#/worker` head show
      rating + review count only (Cari cards do show completed jobs); the Akun reputation row shows reviews.
    - (14) distance not shown, only city: Beranda tukang cards and the `#/worker` head (Cari cards show km).
    - (12) red for a neutral count: the nav badges are #FF3B30 for unread / active counts, as design.md prescribes
      (Material 3 / Apple standard); reported, not changed.
    - (6) partly: the tukang day rate on the Beranda cards has no source line on the card (the profile says "Tarif dari
      tukang sendiri · data contoh"); material prices carry date + source (DB-06), unchanged.
    - Not found: (1)-(5), (7)-(11), (15)-(17) (one primary per screen, 4-tab nav with filled + indicator active state,
      id/en gates, SIMULASI gate, choice-based posting, photos 43-63 KB, CSS-only short animations off under reduced
      motion, sheets stack confirm filled + cancel outline, weight >= 500, amber only on DEMO / stars).
- Tests: `node --check` clean; `node --test` 162/162 (new `tests/design-audit.test.mjs`, 8 tests); smoke exit 0, 296 OK;
  browser check 3,801 OK + ALL OK, zero console messages (new: Akun sub-pages in the 360/390/412 and id/en x light/dark
  matrices; palettes x modes x id/en x 360/390/412 on Beranda, Akun, sub-pages, Settings, Cari, Penghasilan with
  1 DEMO badge, <= 1 filled button, text >= 12 px / 500, 48 px targets, no horizontal scroll; Halloween placement and
  off checks). Role-switch walk green both directions, id + en.
- Assertions changed (they encoded the old layout or the old fixed colours; same content checked at its new place):
  smoke profile checks read the Akun index + its sub-pages (`acct()`); gate 3 checks the nav tokens (Violet values
  unchanged) and the inline active icon; gate 6 measures every palette's surfaces; gate 9 expects ghost + cobweb on
  the empty stage and the six characters across Beranda / Cari / Pesanan; smoke cache pin v21 -> v22.
- Steering: design.md now states the semantic-token rule, the palette nav values and the Halloween placement rules
  (the brief's nav-indicator requirement replaced the fixed #46335E rule; Violet keeps #46335E).
- Not checked: real phone, throttled 3G, 200% text on the new sub-pages (the existing 200% routes pass).
- CSS now 58,766 bytes (55,699 before; budget 50 KB).

### P12 residuals (`.kiro/specs/p12-residuals/`, branch `feat/p12-residuals`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. Governing
  source: Keputusan Final v1.1. No other Final number changed.
- Brief vs Final, reported (the Final was applied, product.md "Source of truth"):
  - D1 G-11: the Final has a 1-day grace before the 0,5%/day; the brief did not mention it. Grace applied.
  - D2 B-27: the Final's ranking demotion lasts 30 days; the brief said 90 days. 30 days applied. Needs the
    project owner's confirmation if 90 was intended (that would be a Final change).
  - D3 D-07: "free <=2 km" read as "the first 2 km of each person's day are free" (the brief's wording).
  - D4 F-18: §2.9 has RELEASED -> HELD but no way back for the "1x automatic retry". Added HELD -> RELEASED,
    guarded (reason `payout_retry` only, only a stage whose payout failed, once, after the account update).
  - D5 §3.8: with fewer than 5 verified Tier 2 tukang the "ketersediaan terbatas" label must stay. It stays.
- Item 1, transport (D-07): BUILT. `PRICING.transport` (Rp2.000/km/person/day, first 2 km free, max Rp100.000,
  provisional), `lib/pricing/transport.js`. Booking: each person (kenek travels with the team) gets per-day x days
  from the straight-line distance between the tukang's domicile kecamatan and the job kecamatan (demo distance,
  labelled). Goes into the deal price, the stage plan and each person's payout row; stays out of the deposit
  base and the fee base. Own line "Transport (sementara / provisional)" on the booking confirmation, the Scope
  price part and the money screen. The estimate (no tukang yet) shows the rule and "counted when you choose".
  Note: most seeded Bandung tukang live within 2-4 km of the demo homeowner, so the amounts are small or Rp0;
  Jabodetabek seeds hit the Rp100.000 cap.
- Item 2, Tier 2 electrical: BUILT. Seed `t23` Deden Supriatna, Kota Bandung (Bojongloa Kaler), verified
  `electrical_tier2` certificate (fictional number, DEMO). `#/power-out` "inside / not sure" lists certified
  tukang with "Pesan"; `#/book/<id>?job=power_out` is the normal booking (Scope gate, deposit, work, handover,
  release) with trade electrical (EL-04 warranty 30 days), the NIDI/SLO warning (EL-05) and the emergency rate
  shown, not added (D-13, as before). Not built: same-day scheduling (booking dates are always after today) and
  the EL-07 2-hour response hand-over to the next Tier 2 tukang.
- Item 3, borongan overrun (G-11, G-16): BUILT. `lib/borongan.js`; recorded at the handover
  (`completion.overrun`), deducted at the final release from the LEAD's row only (never the kenek), capped by that
  payout (B-07/B-08), returned to the homeowner as a new `refund` row `<id>:overrun`. Deadline extended by safety
  pause days and funded change-order extra days (homeowner-caused). Money screen row with rule, preview and the
  applied amount. Base = buyer price (the §2.10 worked example: 3 days late = Rp21.090 on Rp2.109.000, tested).
  Not built: G-12 (kenek paid per extra day out of the lead's payout) and a force-majeure exemption input.
- Item 4, materials auto-approve (K-6, BH-20): BUILT. `lib/materials.js`: a shopping list or a reimbursement
  receipt waits 12 h; homeowner approve/reject before; the sweep approves it AT the deadline. Countdown on the
  homeowner's decision card, the tukang's view (SIMULASI form + line in "Pilihan lain") and the chat; chat line +
  notification to both sides on auto-approval. Approval moves no money. Not built: the Channel C payout itself
  (receipt checks, registry, caps), so a receipt approval is a record only.
- Item 5, payout retry (F-18): BUILT. Failure returns every still-out row of the stage (`payout_return`), stage
  RELEASED -> HELD "payout_failed", notification "perbarui rekening"; "Perbarui rekening (tukang)" (SIMULASI)
  triggers the ONE automatic retry with new keys (`...:retry`); a second failure stays HELD with no further retry.
  The last stage moves the order too (RELEASED -> HELD -> RELEASED -> PAID -> RETENSI_DITAHAN); start / cancel
  are refused on such an order. 3-working-day line then "funds held, tukang phoned" (SIMULASI). Demo trigger:
  "Gagalkan transfer berikutnya" (SIMULASI) on the money screen.
- Item 6, strike ladder (B-27, B-18): BUILT. `lib/strikes.js` (90-day window): 1st warning; 2nd ranking -0,10
  for 30 days (D2) + no new jobs 3 days; 3rd no new jobs 14 days + review. Applied in matching (`barred` filter
  reason, demotion subtracted in `scoreOf`), on booking (`blocked: "barred"` with the date), on the ended order
  (which step) and as a neutral line on the worker profile. Not built: B-21 recovery (5 clean jobs erase 1),
  the review/appeal workflow, homeowner strikes; the tukang-mode own profile shows nothing (the demo tukang is not
  a seed tukang, so it never has strikes).
- Item 7, mediation (§2.4, §2.9, §3.13): BUILT. `resolveStage` / `resolveDispute`; actor `mediator` (only the
  mediator may decide, and only a dispute). Release / split 50:50 / refund move only the frozen stage money: the
  tukang's share minus 10% retention, materials to the store, fee only on wages paid, the rest refunded to the
  homeowner; kenek never paid twice, kenek retention kept. Last stage: the order goes to RESOLVED_* and its
  retention is released after the warranty by the normal sweep. SIMULASI mediator card on the money screen with
  the F-12 deadline (3 / 5 working days). Not built: S-13 homeowner strike for a baseless dispute, appeals,
  SLA-expiry partial release. Reviews stay closed on mediated orders (lib/review.js only allows PAID orders).
- Item 8, sub-jobs (G-19): NOT BUILT. The stage machinery does not extend naturally: a post is one job of one
  trade with one team; stages split time, not trades. Sub-jobs need multi-trade packages, a team and lead per
  sub-job and backups (§3.10). Not faked; stays in Known bugs.
- Item 9, tokens + hero: BUILT. App tokens now follow the mockup: light bg #FFFFFF, card surface #F5F0FF,
  raised #FFFFFF; dark bg #060510, surface #1A1033, raised #221544, chip tint #2A1B4E; cards no border, 16 px
  radius, violet soft shadow; buttons 12 px radius, 48 px; search bar raised without outline; header on the
  background, no border. Mirrored in `lib/tokens.js` (theme-color = background). Contrast measured with
  `lib/contrast.js`: light text 15,87 / text-2 9,22 / muted 6,76 on #F5F0FF; dark text 17,24 / muted 7,09 on
  #1A1033. Light warning #B45309 measured 4,49 on #F5F0FF (fails 4,5): changed to #A04A07 (5,40; only used as a
  border colour). Hero on homeowner Beranda as in the mockup (gradient, blob, painter photo, "Tukang ke rumahmu",
  white "Posting Paket" to `#/post`; Halloween cobweb top-left, never on the link). Left out: the mockup's
  carousel dots (one slide only) and the location line under the greeting (not asked).
- Tests: `node --check` clean; `node --test` 154/154 (new `tests/p12-residuals.test.mjs`, 15 tests incl. money
  properties: transport, overrun, random payout failures/retries, any mediation outcome; all close
  funded = released + returned + held, never negative); `node tests/smoke.mjs` exit 0, 296 OK; browser check
  1841/1841, zero console messages, P12 screens (materials decision, failed payout order + money screen,
  disputed stage completion + mediator money screen, chat with countdown, power-out inside, Tier 2 booking) in
  id + en x light + dark x 360 / 390 / 412 (no horizontal scroll, 48 px, nav clearance, text >= 12 / 500, at most
  one filled button). Role-switch walk green. Screenshots reviewed at 390 px (Beranda light/dark, money screens).
- Assertions changed (they encoded old behaviour): completion-review per-person rows now include each person's
  transport; booking-chat Property 2 adds HELD>RELEASED and the two guards; the JK-04 unit uses t13 instead of a
  random tukang (the new seed shifted the random pick onto a tukang off by seed); gate 8 allows the `hero-photo`
  self-hosted image; smoke cache pins v20 -> v21.
- Not checked: Halloween screenshots of the new screens (gate 9 passes), real phone, throttled 3G.
- CSS now 55,699 bytes (budget 50 KB, 54 KB before).

### Flow simplification, P11 (`.kiro/specs/flow-simplification/`, branch `feat/flow-simplification`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. Binding source:
  the project owner's P11 direction (20 Nov: simpler flow and plain language, not a bug-fix-only pass).
- One decision per booking / chat screen (R1):
  - Booking confirmation `#/book/<id>`: "Ya, pesan" is the only decision. "Tawar harga" moved to its own screen
    `#/book/<id>?...&step=offer` (one field, one button "Pakai harga ini", back to the same booking). Bounds unchanged.
  - Order screen `#/booking/<id>`: state + Scope summary + ONE decision card from `decisionOf(o)` (exported):
    ended > homeowner approval > SIMULASI tukang approval > deposit > change order waiting for the homeowner > work.
    Money, other change orders, the change-order proposal form and cancel sit in one closed layer "Pilihan lain" /
    "Other options". The 3 comprehension questions are asked one per view ("Pertanyaan 1 dari 3"); the approve
    button shows after the third answer; a wrong answer brings back that question with its reason. Before both
    approvals the deposit card stays as the locked next step (disabled button, product.md "Scope of Work").
    "Minta dijelaskan manusia" stays on the approval card as a text link.
  - Money screen `#/escrow/<id>`: the decision card first (pay deposit / fund the next stage), then one closed layer
    "Status, tahap dan riwayat" (status steps, money rows, stages, ledger, audit log); the cash warning (A-04) stays
    its own closed layer. SIMULASI labels unchanged.
  - Chat: the repeated "one conversation per order · sample data" line is gone from the list; the SIMULASI reply is a
    text link, so sending a message is the one decision of the thread. The §3.7 sentence, the no-DP line and the
    SIMULASI filter line stay where the Final puts them.
- Scope of Work (R2): the summary is 3 plain lines, "Pekerjaan / Total harga / Selesai" (en "Work / Total price /
  Done by"), with the full 11 parts one tap away ("Lihat rincian lengkap") on the confirmation, order and chat.
  Deposit, team and start time are in the parts and on the decision cards.
- Surface glossary (R3): `components/summary-card.js` keeps it (`DETAIL_TERMS` = the 5 role-clarity terms, still
  kept out of default views; `SURFACE_TERMS` = the 7 pairs ratified on 21 Nov 2026), text in i18n `plain.<key>`.
  The id texts are the ratified ones word for word (`plain.payout`, `plain.strike`, `plain.changeOrder`,
  `plain.firstJob`, `plain.ownerAssessment`, `plain.emergencyFund`, `plain.rateLight`); en texts are translations.
  `explainLayers()` now also explains a term found in the default view, right after the top-level block where it
  first appears, once per screen, and skips terms a component already explained. UI words: "Job Perdana: 0%" /
  "First Job: 0%", "Lampu tarif" / "Rate light", "Perubahan resmi (change order)" / "Change orders".
- Glossary complete (follow-up, same PR #27): the project owner supplied the four canonical pairs of the project
  skill that were never in the repo. Applied exactly as `plain.deposit` ("deposit/DP = uang muka"), `plain.scope`
  ("Lingkup Pekerjaan = daftar kerja yang disepakati"), `plain.borongan` ("borongan = harga tetap untuk seluruh
  pekerjaan, bukan harian"), `plain.retention` ("retensi = uang yang ditahan sebentar setelah kerja selesai, sebagai
  jaminan") (Indonesian UI strings); en: "Deposit = the down payment", "Scope of Work = the agreed list of work",
  "Lump sum = one fixed price for the whole job, not per day", "Retention = money held for a short time after the
  work is done, as a guarantee". Recorded in `SURFACE_TERMS` (`components/summary-card.js`); patterns match the UI
  wording in both languages: deposit / DEPOSIT / DP; Lingkup Pekerjaan, Lingkup Kerja, Scope; borongan, Lump sum (en
  UI word); retensi, retention. The glossary now holds all 14 canonical pairs (AHSP, OH, escrow, the 4 canonical,
  the 7 ratified) plus coefficient and Bayesian as extra entries (16 in `TERMS`).
  Wired by `explainLayers()` on every screen: checked that the explanation shows on the booking confirmation,
  order (before and after the deposit), chat, Pesanan, money screen and the posting pay step, id + en. Gate RC-1
  (every term explained on the same screen, every route, both roles, id + en) passes with the 16 terms.
  Tests: `node --test` 139/139 (unit R3.1 now checks the 4 canonical texts exactly and that the glossary holds the
  14 canonical pairs + the 2 extras; it checked "12 pairs" before); smoke exit 0, 296 OK; browser check 1457/1457
  (the extra explanation lines keep 360 / 390 / 412 px clear: no horizontal scroll, nav clearance, 48 px).
  Dictionaries now 102,261 (id) / 100,688 (en) bytes.
- Mockup alignment walk (R5), every screen of `mockup/index.html` against the app at 390 px. Found and fixed:
  1. Material-tier pictures (posting material step): drawn dot-square pictures, not in the mockup. Now the mockup's
     tier disc (40 px round tint with the tier initial, as the Estimasi tier cards) and the step opens with the job
     photo when there is one. The unused tier drawings were removed from `components/post-art.js`.
  2. `mockup/README.md` "8 tukang active today": now "up to 8 tukang whose status is Tersedia today" (JK-04 has
     three states; "active" reads as Bekerja). Same wording in the mockup CSS comment.
  3. `mockup/assets/icons/SYSTEM.md` "Nav toggle" ("tinted pill + bold label"): now "Nav state" with the design.md
     wording (56 x 32 tonal indicator #46335E / #54331A, label 600 active / 500 inactive, filled vs outline shape).
  4. SYSTEM.md black-cat eye midpoint "50% / 34.8%": now the two eyes at 41.9% / 58.1% (design.md, mockup CSS).
  5. Mockup README and index.html deposit "min Rp150.000": Keputusan Final A-01 has no minimum. Text and the demo
     formula fixed; every number shown is unchanged (Rp300.000 etc. are above that old floor).
  6. Beranda trade tiles used Lucide sprites; design.md forbids a sprite for a trade. Now the final category icon
     files at 32 px with the theme variant (`components/trade-icon.js`, shared with posting).
  7. Price on the Beranda tukang cards sat on an amber background; design.md: amber never as a background. Now a
     plain 700 price with a 500 "/hari". Gate 11 now expects amber background only on the DEMO badge.
  8. DEMO badge was a grey outline; mockup + design.md: amber with dark text (5.31:1).
  9. Header showed a text wordmark; design.md: the logo SVG files as-is. `assets/mytukang-logo-{light,dark}.svg`
     copied from `mockup/assets/` and shown per mode.
  10. Beranda search bar had no trailing round primary button (mockup + design.md "Search bar"): added (decorative,
      inside the one link).
  11. Chips were white with a grey outline; mockup + design.md: tint fill, active = solid primary.
  Found, NOT fixed:
  - Design tokens differ from design.md and the mockup (the brief forbids token changes): background #F6F7F9 (design
    #FFFFFF), card surface #FFFFFF (design tinted #F5F0FF), cards with a 1 px #E5E7EB border (design: no border),
    radius 12 px (cards 16-20), shadow 0 1px 3px grey (design violet soft shadow), dark background #111827 / surface
    #1F2937 (design #060510 / #1A1033), buttons pill-shaped (design 12 px). Needs the owner's decision.
  - Beranda hero banner ("Tukang ke rumahmu", "Posting Paket") and the location line under the greeting: not in the
    app. New content; left out because P11 trims screens. Needs a decision.
  - "Tersedia Hari Ini" shows initials; the mockup shows photos. The app has one photo per trade, not per person, so
    two different tukang would share a face.
  - Cari: mockup filter chips "Terdekat / Rating 4,5+ / Harga wajar" and the 4-tile category row with "3+ Lainnya";
    the app filters by trade and date and shows the 6-tile grid (design.md allows it). Functional choice, kept.
  - Search bars keep the 2 px primary outline (mockup: raised, no outline).
- JavaScript (R6), measured with headless Chromium (fresh context, service worker off; on-disk size of every .js
  the page requested) and on disk (every deployed .js, tests and mockup excluded):
  - Before: 768,560 bytes (107 files) on EVERY route, login included; on disk 775,603 bytes.
  - After: login 173,573 (18 files); Beranda 427,117 (67); Cari 458,382 (80); Posting 507,000 (85); Chat 565,392
    (91); Pesanan 593,713 (96). English mode loads only the English dictionary (Beranda en 425,549). On disk 788,986
    bytes (+13 KB: the new screens and strings).
  - How: `lib/router.js` loads page modules with `import()` (render stays synchronous once loaded; `preload()` for
    tests); `lib/session.js` holds the order / chat / posting modules the nav badges need, loaded only with a
    session; `lib/i18n.js` loads one dictionary per language (top-level await for the active one, `setLang` returns
    the load of the other); `initials` moved to `lib/format.js` so the header does not pull the tukang data.
  - Not done, with the reason: (a) splitting each dictionary per screen (the largest part left, ~100 KB per
    language): `t()` is synchronous and shared by components across screens, so a missing chunk would show raw keys
    in a flow; (b) loading the order modules only when orders exist: `sweepOrders` must run before every logged-in
    render, and making it async delays every screen while the order screens need the modules anyway. The 300 KB
    budget is met only by the login screen; logged-in routes stay over it.
  - Offline: `sw.js` v20 precaches every on-demand module (+ `lib/session.js`, `components/trade-icon.js`, logos).
    Checked in Chromium: first visit online, then offline: 12 routes (incl. the offer screen and pages never opened
    online), the English dictionary never loaded online, and a full reload all open from the cache.
  - Bug found and fixed on the way (also on main before this branch): `lib/app.js` registered the service worker on
    the window "load" event, which fires before the module graph finishes, so the worker never registered (checked
    on main: `serviceWorker.ready` timed out). It now registers at once when the page has already loaded.
- Role isolation (R4): green. `tests/role-clarity.test.mjs` Properties 1-3 (200 iterations each), the smoke role
  switch both ways, the browser role walk both directions in id + en at 390 px, and a new unit that switches roles 3
  times and reads Pesanan, the order, chat, money, offer and Beranda screens and the nav in tukang mode: no order id,
  chat text, order status, approval step or draft of the homeowner is readable; all of it is back in homeowner mode.
- Tests: `node --check` clean on all 129 JS files; `node --test` 139/139 (new `tests/flow-simplification.test.mjs`,
  10 tests: decision order, one enabled primary per booking / chat screen in id + en and every pre-work state, offer
  screen, one question per view, layers on order + money screens, 3-line Scope on book / order / chat, the 7
  ratified texts exact + 12 pairs, surface placement of explanations, role switch, lazy loading + precache);
  `node tests/smoke.mjs` exit 0, 296 OK (the full core-flow regression); browser check 1457/1457, zero console
  messages (`PLAYWRIGHT_BROWSERS_PATH=/inner_container/opt/playwright node tests/browser-check.mjs`).
  The booking / chat screens (confirmation, offer, order, chat thread, chat list, money) joined the id + en x
  light + dark x 360 / 390 / 412 matrix (no horizontal scroll, 48 px hit areas, nav clearance, text >= 12 px / 500,
  at most one filled button); the offer screen joined the 200% text check.
- Assertions changed because they encoded the old layout (listed per testing.md):
  - smoke "order screen: gate card, 3 questions, SIMULASI tukang approval ..." -> question 1 of 3 only, tukang step
    not yet shown (R1.3-R1.4).
  - Gate RC-1: the "not in default views" scan uses the 5 role-clarity terms; the "explained on the same screen"
    check covers all 12 (R3).
  - Gate 11 (amber): amber background expected on `.tag.demo`, not on `.price-badge` (design.md; midnight-violet
    R2.6 "amber for price badges" is superseded by the rebuilt design.md and the mockup).
  - Cache version pins v19 -> v20 (smoke, two checks).
  - Test harness: the suites that import the router call `await R.preload()` once (no assertion changed).
- Layout: `main.has-cta` bottom padding 144 -> 168 px: at 360 px in English the blocked booking bar (the "not free"
  line + button) covered the last 11 px of content.
- Visual checks done: 360 / 390 / 412 px, id + en, light + dark, zero console errors (browser check); screenshots of
  the changed screens reviewed at 360 / 390 px. Not checked: Halloween mode screenshots of the new screens (the
  Halloween gate in `node --test` passes), real 2 GB phone and throttled 3G (no device in the sandbox).
- CSS is now 54,084 bytes (budget 50 KB; 53.4 KB before).

### Checklist audit A1, Bugfix-style review pass (branch `fix/checklist-audit`)
- Audited the whole app against an 8-point checklist (SIMULASI screens, one DEMO marker, OTP warning, stamped
  camera proof, no real payment/KTP/SMS, no secrets, money numbers vs Keputusan Final v1.1, no stale values).
  Only failing points were fixed. Items 3, 5, 6, 7 and 8 passed with no change.
- Item 2 (one marker per screen, no label per card), fixed:
  - `pages/orders.js`: SIMULASI removed from every order card ("Ditahan sekarang") and every job card ("Estimasi
    total"); ONE SIMULASI label on the Pesanan title (list view; the empty state has no money, so no label).
  - `pages/requests.js`: SIMULASI removed from every request card; ONE label on the Permintaan title (list view).
  - `components/work-class.js` `workClassLine` (short form on Pesanan / Permintaan cards): SIMULASI removed; the
    plain source line ("Lama kerja dari angka contoh.") stays. The full work-class card keeps its label.
- Item 4 (proof photos from the in-app camera with time + GPS stamp, demo GPS labelled "demo"), fixed:
  - Field mismatch report (`pages/posted.js`, `lib/posting.js` `reportMismatch`): `capture="environment"`; the
    recalc entry now stores `gps` (the demo job address) next to `at`; the pending view shows the stamp
    ("... · GPS lat, lng (demo)").
  - Change orders (`pages/booking.js`): photos were already stamped in data; the stamp is now shown under the
    photos in the change-order list.
  - Posting photo (`pages/post.js`): it becomes the first before photo of the order, so it now uses
    `capture="environment"`; button copy "Ambil atau pilih foto" -> "Ambil foto" (en "Take or choose a photo" ->
    "Take a photo").
- Item 8 note: Keputusan Final v1.1 has no §6.3 any more; §6 says the fix list moved to a separate working
  document (daftar-perbaikan-dokumen.md) that is not in the repo. The stale values were taken from the checklist
  and the git history of design.md (the Meta-style palette: #0866ff, #f0f2f5, #1c1e21, #65676b, `--accent-bg`,
  `--accent-soft`, `--line`). None of them is in the repo. Navy (#1E3A5F / #93C5FD) is a current design.md theme,
  not a stale token.
- Item 7 note: borongan overrun penalty (G-11) and the 12-hour shopping-list / receipt auto-approve (BH-08, BH-20)
  are not built, so no screen shows a number that could disagree. Not added (out of scope).
- Tests: `node --check` 126 files clean; `node --test` 129/129; `node tests/smoke.mjs` exit 0, 296 OK. The new
  behaviour was checked once with a throw-away copy of the smoke script (one SIMULASI on Pesanan and Permintaan,
  none per card; mismatch and change-order stamps shown with "(demo)"); no test files were added. Browser check
  1159/1159 (`PLAYWRIGHT_BROWSERS_PATH=/inner_container/opt/playwright`). `sw.js` cache `v19`; the two smoke
  checks that pin the cache version moved from v18 to v19 (no other assertion changed).

### Repair R2, full repair against Keputusan Final v1.1 (`.kiro/specs/repo-repair-r2/`, branch `feat/leaderboard-escrow`, PR #23)
- Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (round 5). `main` (R1 steering, PR #24) was merged in
  first; conflicts resolved toward the Final (design.md from main; STATUS keeps both sections).
- Money model (order record v8, `lib/order-version.js`; v7 records are no longer read as orders, demo data only):
  - Platform fee (A-05..A-07): `FEES` = 10% of the team wage, cap Rp500.000, 0% on a first job (`orderContext`).
    buyer_price = deal price + fee, seller_payout = deal price, frozen once (`o.money`). The booking screen shows the
    fee amount and the total; "Not decided yet" is gone.
  - Deposit (A-01, A-02, BH-03, E-21): base = team wages + Channel B materials; 40%, max Rp1.500.000, no minimum;
    address total <= Rp500.000 = full escrow; active jobs at the address summed (a Rp0 deposit is possible at the cap).
  - Stages (§2.10): each stage has its own composition (per-person wage + transport, Channel B materials, fee,
    per-person retention); the deposit counts toward Stage 1 and the shortfall is topped up before work
    (`fundStage` funds several stages at once, A-03). Each stage runs the §2.9 machine; stages before the last
    auto-release at the class window (C-01) or on "Cairkan sekarang"; every release carves out the 10% retention
    (PAID -> RETENSI_DITAHAN); per-person rows (`to`); payout failure RELEASED -> HELD with `payout_return` rows.
  - State machine: 17 states incl. NEGOSIASI, RETENSI_DITAHAN, LINGKUP_TIDAK_DAPAT_DILAKSANAKAN; no IN_PROGRESS ->
    DISPUTED; a dispute freezes only its stage (the kenek share of it is still paid, §3.6); direct settlement pauses
    the timer and escalates after 7 days; no `balance` row.
  - Cancellation: > 48 h free, > 24..48 h mid, <= 24 h late; 90/10 (cap Rp50.000) at every tier; team share split
    proportionally per person; tukang cancel = full refund + 1 strike (`cancel.strike`, `strikesOf`). The legacy
    quote model (`quote`, `BOOKING.heldPercent/fullRefundHours`, booking start/handover) is retired.
  - Change orders: price from AHSP (`priceChange`, locked rates) or extra team days; top-up = price + fee on the wage
    part; photo mandatory; safety type pauses work 72 h; rejected + scope impossible -> pro-rata stop -> REFUNDED.
  - Offers: "Tawar harga" on the booking screen before booking, bounded 70%..200% of the MEDIAN team wage; Red
    rates cannot be booked; the chat offer flow is removed; stages are never re-planned.
- Scope: header + 11 parts (daily schedule, safety). Warranty: longer of class and category (C-10).
- Chat / booking: the full §3.7 anti-bypass sentence and the phone-flag sentence; the no-DP line (§3.7).
- No demo fallback (DB-01): unmapped jobs show "Harga belum terverifikasi" and cannot be booked.
- Matching: Quality = (Bayesian - 1) / 4; FairPrice = min(1, total / median); step table removed.
- Leaderboard: profiles show only the badge ("Masuk papan peringkat", a label) + rating; progress on the Beranda
  card; quality component uses the E-14 Bayesian rating; E-22 gate tests (4/3, 5/2, 5/3, pair cap) kept.
- Labels: "Disarankan" / "Recommended"; SIMULASI on leaderboard + search; beginner rule and label removed; owner
  Beranda card "Peringkat tukang di kotamu" / "Top-rated tukang in your city".
- Prices: ranges per tier + city + sample date + source (`data/prices.js`, demo source), the DB-06 warning on every
  price screen; the midpoint is only the arithmetic basis.
- "Listrik mati": in-app Tier 2 screen `#/power-out` (PLN 123 only when outside; diagnosis + repair inside;
  EL-07 2 h response; EL-08 per-point ranges; Tier 3 directory stays Phase 2).
- Privacy: no account identifier in LICENSE/STATUS; catalog comment reworded. Reference images (13 third-party
  screenshots, 4 Irasutoya PNGs) archived outside the repo; notices say so; `assets/photos/PROVENANCE.md` added.
- Enum renames: work class light/medium/heavy (was ringan/sedang/berat), AHSP pay key daily (was harian), AHSP roles
  head/foreman (were kepala/mandor), availability homecoming (was mudik, `homecomingUntil`, `onHomecoming`).
- Specs citing the Final: booking-chat, find-tukang, ahsp-estimate, guided-posting, foundation, leaderboard-escrow,
  completion-review.
- Tests: `node --test` 129/129; `node tests/smoke.mjs` exit 0, 296 OK, 0 FAIL; browser check 1159/1159
  (`PLAYWRIGHT_BROWSERS_PATH=/inner_container/opt/playwright`; `#/power-out` and `#/leaderboard` added to the matrix).
  New tests: fee, deposit + E-21, stage composition + top-up, per-stage retention, per-person rows, §2.9 edges,
  per-stage dispute, negotiation, payout failure, scope stop, cancellation tiers + tukang cancel, change-order
  pricing, offers, anti-bypass text, Quality/FairPrice, warranty per category, price ranges, Listrik mati.

### Leaderboard, stage escrow and earnings, P9 (`.kiro/specs/leaderboard-escrow/`, branch `feat/leaderboard-escrow`)
- Correction round 3 (same PR #23), item C, earnings discoverability: tukang Beranda has a "Penghasilan bulan
  ini" / "This month's earnings" card (`pages/home.js`, `.earn-entry`, wallet icon, month name, amount) that opens
  `#/earnings`; the Akun link stays. The amount is this month's total so far from the same list as the Earnings
  screen (`earningsInput` + `monthView`), so both always show one number. The tukang Beranda note no longer says
  requests and earnings are missing (they use sample data now). Tests: `node --test` 113/113 (unit: card amount =
  Earnings hero total for t03 and t13, id + en, no card in owner mode); smoke 299/299; browser 1141/1141 (card in the
  360/390/412 x id/en x light/dark matrix, >= 48 px, inside 360 px, tap opens `#/earnings` with the same total, zero
  console messages); `node --check` clean.
- Correction round 2 (same PR #23):
  - Item A, bug from the live app: the Pesanan empty state is role-aware (`pages/orders.js`). Homeowner: unchanged
    copy and "Cari tukang" to `#/search`. Tukang: "Belum ada pekerjaan berjalan." / "Pekerjaan yang kamu terima akan
    muncul di sini." and "Lihat pekerjaan di dekatmu" to the tukang home `#/home` (en "No jobs in progress yet." /
    "Jobs you accept will appear here." / "See jobs near you"); keys `orders.tk.*`.
  - Item B, leaderboard discoverability: two Beranda entry cards (`pages/home.js`, `.lb-entry`; the Akun link
    stays). Homeowner: "Tukang terbaik di kotamu" / "Top tukang in your city" to `#/leaderboard` (own city). Tukang:
    "Peringkatmu" / "Your ranking" with the own standing on the main skill in the domicile: "#1 dari 1 · Keramik ·
    Jakarta Timur" past the E-22 gate, else the gate progress line, or "Tukang Baru · Nilai awal 50"; opens that board.
  - Tests: `node --test` 112/112 (units: tukang empty state in id + en never shows "Cari tukang" or `#/search`;
    entry cards for both roles and the three tukang cases t03 ranked / t19 progress / t18 new); smoke 298/298 (owner
    and tukang cards; tukang Pesanan empty state with the tukang scope emptied for the check); browser 1139/1139
    (Beranda both roles and tukang Pesanan added to the 360/390/412 x id/en x light/dark matrix; each card >= 48 px,
    inside 360 px and opens the board; zero console messages); `node --check` clean.
- Correction round (Keputusan Final v1.1 E-22, same PR #23): a tukang is RANKED only with >= 5 completed + paid
  jobs in that skill from >= 3 different homeowners inside the 90-day window. Jobs of one homeowner-tukang pair
  beyond the collusion cap (3 per pair per 90 days) count for nothing: not the gate, not any score part. The cap is
  the review module's rule, extracted as `capPairs` in `lib/review.js` (`countedEntries` = valid stars + `capPairs`,
  P8 behaviour unchanged), applied in `lib/leaderboard.js` (`cappedFacts`, `gateOf`, `LEADERBOARD.gate`). Facts now
  carry `ownerId`. Below the gate a tukang is not on the board; the tukang / worker profile shows "Belum masuk papan
  peringkat — 3 dari 5 pekerjaan selesai, 2 dari 3 pemilik berbeda." (en "Not on the leaderboard yet — ...") with the
  capped counts; zero eligible jobs keeps "Tukang Baru" + "Nilai awal 50". The leaderboard screen states the gate.
  Seeds (`data/sample-history.js`): 5-8 paid jobs in the main skill from 3-4 homeowners per reviewed tukang, so the
  top tukang of all 18 seeded boards passes; t19 (Iwan) is the below-gate demo (3 jobs, 2 homeowners); t13, t20, t03
  each have one homeowner over the pair cap. Tests: `node --test` 110/110 (new units E-22 (a)-(e) + seeded boards;
  Property 4 also checks "on the board exactly when the gate passes" and the pair cap on every input set;
  mutation-checked: no cap, no gate, no owner rule each fail); smoke 295/295; browser 990/990; `node --check` clean.
  Assertions changed (they encoded "a new tukang sits on the board at 50"): Property 4 and the Kota Bandung board
  unit now check the tukang's own standing (50, "Tukang Baru") and that it is off the board; the leaderboard screen
  unit and smoke check expect no "Tukang Baru" row and the gate line.
- Task 0: `.kiro/steering/design.md` gained "Mobile sizing standard (binding)" (48x48 dp hit areas, 4/8 dp grid,
  360 dp reference, checked at 360/390/412 px with no horizontal scroll, nav clearance 64 + 22 + 16, text grows at
  200%, one locked photo ratio per card type). Nothing else in design.md changed. No `AGENTS.md` exists.
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built.
- Stage funding (`lib/escrow/stages.js`): a stage plan is frozen at booking (`order.stages`). Full escrow (<= 500.000)
  = 1 stage; otherwise stage 1 = the deposit and the rest is 1 stage (1-2 work days) or 2 stages (3+ days). Each
  stage is funded before it is worked (`stage_fund` ledger row, key `<id>:stage:<n>:fund`; only the first unfunded
  stage; start refused until funded) and stages before the last are released only after stamped proof photos +
  the homeowner's confirmation (`stage_release`, key `<id>:stage:<n>:release`). The last stage is the P8 handover
  (confirmation or class-window auto-release, minus the 10% retention). A dispute freezes every stage move. The
  escrow state machine did not change. The P8 `balance` row now applies only to orders stored before P9.
- Money view (`moneyOf` / `moneyView`): held now, paid to the team, remaining (held + not yet funded, with the
  unfunded part named), warranty retention as its own line. On the escrow screen (SIMULASI label kept) and, in plain
  words, on the order screen. Stage list + one "Fund stage n" button on the escrow screen; cash only behind a
  closed "Bayar tunai?" disclosure with the product.md warning, no cash action.
- Completion screen: stage start (or a link to fund it), proof photos, owner confirmation for each stage before
  the last; the handover form shows only for the last stage. Order screen names the open stage.
- Leaderboard (`lib/leaderboard.js`, `#/leaderboard`): one board per kabupaten/kota AND skill (chips), weights
  30/20/20/15/15, 90-day window, only completed AND paid jobs; each component starts at 50 and is smoothed with 3
  pseudo-jobs, so a tukang without counted jobs is exactly 50; "Tukang Baru" when the tukang never had a paid job.
  Plain meanings in the default view, values + weights in each row's detail layer. Inputs: sample history
  (`data/sample-history.js`, DEMO, dated relative to today, includes unpaid / open / old jobs that never count) +
  facts from stored orders (`factOf`). The national rank on the tukang and worker profiles is gone: they show the
  domicile rank linking to that board (`components/rank.js`).
- Earnings (`lib/earnings.js`, `#/earnings`, Akun drawer in tukang mode): mockup "11 · Penghasilan" layout (violet
  hero total + pills, month arrows + "Hari ini", Monday-first grid, paid jobs, Total row). Violet = income day, grey
  = no job, red = penalty day only (a penalty off a job day is dropped); legend + icon so colour never stands alone.
  Each job day opens a bottom sheet (jobs, penalties, net). No platform line anywhere; penalties per product.md.
  Sample jobs at the profile's day rate (DEMO) + the tukang's own paid orders.
- `sw.js` cache `v17` (+ 9 new files). Icons `chevron-left`, `triangle-alert`, `trophy` added from Lucide.
- Tests: `node --test` 104/104 (new `tests/leaderboard-escrow.test.mjs`: Properties 1-4 x 200 iterations, tagged
  `// Feature: leaderboard-escrow, Property N`, also seeds 1, 7, 42; mutation-checked by hand: negative balance,
  remaining without the unfunded part, confirm without proof, start/release without funding, early handover,
  unpaid jobs counted, new tukang at 0 all fail a property; units: weights sum to 1.0, penalty is the only red day,
  penalty amounts, stage plan, stage gates, per-domicile boards, screens in id + en). Gates cover `#/leaderboard`
  and `#/earnings` (both roles, id + en). Smoke 292/292 (stage walk in the P8 flow, new screens, English leak).
  `node --check` clean on 124 files. Browser (`tests/browser-check.mjs`): 990/990, including leaderboard, escrow
  money view (3 orders), order and completion screens, earnings (2 months) at 360/390/412 px in id + en, light + dark:
  no horizontal scroll, every tappable >= 48x48, nav clearance, text >= 12px / 500, at most one filled button, 7
  calendar columns >= 48 px at 360 px, penalty sheet, red tiles = penalty days, 200% text, zero console messages.
- Assertions changed because they encoded the old behaviour (for the reviewer): P8 test/gates/smoke helpers now run
  the stages before the handover; P8 Property 4 counts stage releases in "the team gets the whole deal"; smoke
  profile checks expect the domicile rank ("#1 dari 1", Tukang Baru) instead of "#5 dari 20" / "unranked"; sw v17.

### Repair R1, steering rebuild (`.kiro/specs/steering-rebuild/`, branch `repair/r1-steering`)
- Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). Steering only; no
  app code changed (lib/, pages/, components/, data/ untouched). The branch was brought up to date with `main` first.
- product.md rewritten: Three Materials Channels (no material advance); deposit 40% of the A-01 base, max
  Rp1.500.000, no minimum, ≤Rp500.000 full escrow, cumulative per address (E-21); Stage-1 top-up; 90/10 forfeiture
  split (platform ≤Rp50.000) at every homeowner-cancellation tier, exactly 24 h = <24 h tier; penalty cap B-07;
  Jaminan MyTukang guarantee 2 = rework or retention back; "Disarankan" label; Quality = (rating − 1) ÷ 4; C-12
  unsigned handover; F-18, §3.14 kill switch, A-16, A-19 refund gateway costs, A-18 failover, §3.28 Demo Mode,
  E-25, F-27, the blanket legacy rule; personal attributions removed.
- structure.md: 31 entities (MaterialPurchase replaces UangMukaBahan; Strike, PenilaianPemilik, AuditLog added);
  §2.9 escrow state machine with NEGOSIASI, RETENSI_DITAHAN, LINGKUP_TIDAK_DAPAT_DILAKSANAKAN and RELEASED → HELD.
  The folder list now names modules generically (the old list named `.html` pages that do not exist).
- tech.md: eight §4.10 mechanisms, per-class timers (no flat 24 h), 8 SIMULASI screens, repository identifier removed.
- design.md: 4 themes × 2 modes = 8; body text 17.74:1; High Contrast ≈17.7:1; Scope 11 parts; binding "Mobile
  sizing standard"; seeded demo account without a name; verification at 360/390/412 px.
- New steering: pricing-rules.md (fileMatch), anti-fraud.md (auto), testing.md (fileMatch).
- `mockup/assets/halloween/openmoji-reference/NOTICE.md` now defers to `mockup/assets/icons/SYSTEM.md`: the Halloween
  characters are original project drawings; the OpenMoji folder is reference only (CC BY-SA 4.0). Checked: no SVG
  path in `mockup/assets/halloween/*.svg` matches an OpenMoji path.
- Tests: `node --test` 93/93 pass; `node tests/smoke.mjs` exit 0, 278 OK, 0 failing.

### Role clarity, combined fix session (`.kiro/specs/role-clarity/`, branch `feat/role-clarity`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. No `AGENTS.md`
  exists, and no file or commit in the repo has a "Standar ukuran mobile" section (whole tree + git history
  searched); the sizing numbers came from the owner's order (they agree with design.md "Accessibility").
- Role isolation (bug fix): `lib/store.js` scopes every per-user collection by the active role
  (`mytukang:<role>:<key>`): jobPosts, postDraft, bookings, chats, interest, notAFit, availability, notifications.
  Every caller is scoped without a code change. Shared by design (`SHARED_KEYS`): accounts, session, otp, role,
  profileTukang, demoJobs (account identity + the tukang profile's reputation), lang, theme, palette, halloween.
- Migration: any legacy unscoped value is moved on access (merged, scoped items win, legacy key removed):
  jobPosts / postDraft / bookings / chats / notifications -> homeowner; notAFit / availability -> tukang; interest per
  entry (alone at its job + time and by the account's tukang profile = tukang tap; the SIMULASI batch = homeowner).
- Badges: `navBadges(role)` in the router; Chat counts unread from the other party read as that role
  (`readerOf`). Chat page reads / marks as the active role.
- Tukang feed: Permintaan lists sample jobs of sample homeowners (`data/sample-jobs.js`, built on the fly by
  `samplePosts()` with the same pipeline as publish, `buildPost`; each carries its kecamatan), never the account's own
  posts. s4 (tiling, East Jakarta) is for the default profile t03; s1 painting, s2 masonry, s3 carpentry in Bandung.
- Simpler ordering: one decision per screen (room / floor, start date / arrival time, access / location, meals /
  survey are separate steps); repeated notes removed (saved line only on the first screen; pay, team, photo, reno
  notes folded into the lead or said where decided). Layered views: a 5-line summary card (what work, total,
  deposit due, dates, who) + "Lihat rincian lengkap" on the posting summary, the booking confirmation, the order
  screen, Pesanan, the chat pin (Scope of Work) and the job page; the AHSP card shows the chosen total and moves
  every per-line figure behind "Rincian hitungan". Booking confirmation lost its price, money and rules cards
  (facts are in the Scope parts or on the order screen where they are decided; rate, fee, start, location are in
  the detail). Order screen: status, Scope summary, then the card of the current decision.
- Plain language: no AHSP / OH / escrow / coefficient / Bayesian in default views (state tags, buttons, Pesanan,
  Permintaan, job page, order, chat warning, change orders); `explainLayers()` (router, every screen) adds a one-line
  plain explanation in the first detail layer containing each term; the money screen `#/escrow` is the detail
  layer of the deposit (explained under its title, keeps the design.md SIMULASI escrow label). The booking
  confirmation and survey card say "SIMULASI · Tidak ada uang sungguhan yang berpindah" instead.
- Mobile sizing: every margin / padding / gap on the 4 px grid (gate RC-2; exception below); summary, buttons, chips,
  links, option labels min 48 px; `.tag` min-height 24 (padding 0 12); fixed heights on text (`.band`, `.wk-flag`,
  badge) -> min-height; card photos locked: big tukang card 5/3, 2-up 6/5, photo preview 4/3, thumbnail 1/1;
  sticky-bar screens clear 144 px (the bar wraps at 360 px); body clearance 102 px (64 + 22 + 16).
- `sw.js` cache `v16` (+ `components/summary-card.js`, `data/sample-jobs.js`).
- Tests: `node --test` 93/93 (new `tests/role-clarity.test.mjs`: Properties 1-3 x 200 iterations, tagged
  `// Feature: role-clarity, Property N`, mutation-checked against one shared scope and a fixed chat reader;
  migration, shared-key, sample-feed and router-badge units; gates RC-1 plain language in default views for both
  roles in id + en, RC-2 4 px grid, RC-3 photo ratios / no fixed text heights); smoke 278/278 (new: summary-only
  posting walk that answers one decision per screen and publishes from the 5 lines, role switch both ways);
  `node --check` clean. Browser (`tests/browser-check.mjs`, headless Chromium, serves the repo in-process): 356/356 -
  30 homeowner + 5 tukang screens at 360 / 390 / 412 px (no horizontal scroll, every tappable >= 48 x 48, last content
  above nav and sticky bar), 200% text on 8 screens (no clipped text), summary walk, role switch end to end through
  Akun at 390 px in id and en both directions (Pesanan, Chat, Home draft, Permintaan, Libur, badges), zero console
  errors or warnings.
- Assertions changed because they encoded the old shared behaviour (listed for the reviewer): smoke "Permintaan:
  jobs I pass" (now sample jobs), "the tukang sees the same held amount" (now: never), "Libur hidden from Tersedia
  Hari Ini" (now: tukang-scoped), step order string, schedule windows (own screen), Pesanan AHSP codes / source
  copy, sw v16; gates 12 (plain SIMULASI line on booking) and 13 (Permintaan has tonal buttons only); tests point
  their raw storage keys at `mytukang:homeowner:<key>`.

### Completion, handover and double-blind review, P8 (`.kiro/specs/completion-review/`, branch `feat/completion-review`)
- Task 0: `.kiro/steering/product.md` cancellation line now follows Keputusan Final v1.1 (A-19, B-13, B-15): forfeited
  money from owner cancellation / ghosting splits 90% team / 10% platform dues capped at Rp50.000 per incident; the
  platform fee is refunded in full; work pay and other compensation stay 100% to the tukang. Nothing else changed.
  (`lib/escrow/cancel.js` already implemented this split in P7.)
- Correction round (Keputusan Final v1.1, same PR #21):
  - C-01: the inspection + auto-release timer is one timer per work class, read from the job's locked class frozen
    on the deal (`deal.cls`): Light 24 h, Medium 48 h, Heavy 72 h from the digital handover (the tukang's signature
    at submission). `ORDER.inspectionHours` replaces the flat `autoReleaseHours`; `inspectionHoursOf()` in
    `lib/completion.js`; copy no longer names "24 hours". Property 4 and the units use the class timer; a new unit pins
    all three values (released exactly at the window, not 1 ms early).
  - B-12 vs B-13 / B-15 / A-19: in `lib/escrow/cancel.js` the mid band (24-48 h) now pays 100% to the team, platform 0;
    only the late band (< 24 h) splits 90% team / 10% platform dues capped at Rp50.000. `splitForfeit()` is the same
    90/10 split for ghosting / arrival forfeits (B-15, no caller yet). The P7 unit expecting 10% in the mid band was
    corrected; a new unit pins both bands and the cap. product.md's cancellation line now names the split per band;
    Scope part 10 copy says the same.
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. No `AGENTS.md`
  exists; steering + STATUS were the sources.
- Core flow closed end to end: post -> match -> book -> approve x2 -> deposit -> work -> submit -> confirm -> paid ->
  review both sides -> reveal.
- Start (`#/complete/<id>`, HELD): at least one before photo, time + demo GPS stamped; the job post photo is before
  photo 1. Start without a before photo is refused.
- Submit (tukang, IN_PROGRESS -> SUBMITTED): one after photo per before photo shown side by side, each confirmed
  "same spot and angle"; the per-trade result checklist from Scope part 8 (`data/checklists.js`: 2-3 trade items +
  3 common items; older orders derive it from the skill); a note (1-500 chars). Tukang signs the handover; homeowner
  notified (in-app notification on Pesanan, `lib/notify.js`, + a chat system line).
- Confirm (homeowner): ticks the same list, sees the pairs and the note, signs -> SUBMITTED -> RELEASED (owner) ->
  PAID (system). Handover record on the order: order id, tukang name + time, homeowner name + time (or the system
  release time), checklist, pair count.
- Warranty retention: exactly 10% of the team wage (deal.labour frozen at booking, scaled by an accepted offer,
  never above the price) stays held for the class warranty (7/30/30 days); the sweep releases it with its own
  idempotent ledger row when no claim exists. Amount + release date on the completion screen, the order screen and
  Pesanan, for the homeowner and in tukang mode.
- Auto-release: homeowner silent for the class window after the submission (Light 24 / Medium 48 / Heavy 72 h) ->
  the sweep releases at the deadline (by system), the job counts as completed, the 48 h review window starts there.
- Dispute entry: either party, before the confirmation (and before the class deadline), reason from a list + at least
  one photo, before the confirmation and the class deadline -> DISPUTED with audit {by, at, from, to, reason "dispute"}; confirmation, auto-release and every money
  movement are frozen. No resolution screens (out of scope).
- Reviews (`lib/review.js`, `#/review/<id>`): only on PAID + completion. Homeowner: 1-5 stars + text (500). Tukang:
  "Penilaian Pemilik" = automatic facts (deposit paid on time, no open/unfunded change order, meals term of the order)
  + 2 yes/no (site ready on time, would work again) + 140 chars; no star/rating/average field exists. Text moderated
  (phones and links masked, off-app words flagged). Both hidden until both are in or 48 h pass, then revealed at once;
  hidden -> revealed only; one per side, never edited.
- Rating + leaderboard inputs: revealed homeowner reviews feed the P6 Bayesian rating (`matchCtx().ratings` ->
  `inputsFor`), collusion-capped greedily (at most 3 counted jobs of one pair in any 90-day window).
  `leaderboardInputs()` gives completed / on-time / quality / disputes over 90 days for P9. Completion sets `lock:
  false`; SUBMITTED onward the tukang is Tersedia (JK-04).
- `sw.js` cache `v15`. Tests (after the correction round): `node --test` 83/83, smoke 269/269, `node --check` clean.
  First round: `node --test` 81/81 (new `tests/completion-review.test.mjs`: Properties 1-4 x 200
  iterations, also seeds 1, 5, 7, 13, 42, 99, 2026; mutation-checked: reversible reveal, review without payment,
  cap of 4, early auto-release, hold not 10% each fail; units: handover record, no star field, dispute freeze, before
  photo + checklist per trade, retention release, Tersedia + lock + ratings + leaderboard, screens); gates 7 and 13
  cover the new routes; smoke 268/268 (full P8 flow through the router incl. auto-release and dispute, English leak
  check); `node --check` clean on 110 files. Headless Chromium at 390px (Playwright, files served by route
  interception): the full flow from the posting screen (real photo uploads) to the reveal in id + en, light + dark:
  37/37 checks each run (no horizontal scroll, one filled button, no text under 12px / weight 500), zero console
  messages; tukang mode sees the same hold.

### Booking, Scope gate, escrow simulation, chat BETA, P7 (`.kiro/specs/booking-chat/`, branch `feat/booking-chat`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built. No `AGENTS.md`
  exists; steering + STATUS were the sources.
- Core flow closed: post -> match -> book -> approve x2 -> deposit -> chat. "Ya, pesan" now creates an order
  (`lib/order.js`, stored in `mytukang:bookings`, `v: 7`) with the deal frozen: price (job estimate total, AHSP or
  demo; direct bookings rate x days), buyer price = seller payout, work class, tier, team, schedule, warranty and
  inspection per class, cancellation rules, Scope. Chat never changes the price; only "Tawar harga" (formal offer,
  70-200% of the booked price, only before both approvals; accepting resets both approvals and the lock) or a
  change order after the deposit.
- Scope of Work (`lib/scope.js`, `components/scope-card.js`): 10 parts stored as data (keys + values, both
  languages), from the posting answers + AHSP/demo estimate. Shown on the confirmation, the order screen, in
  Pesanan (expandable) and pinned above the chat.
- Gate: deposit button `disabled` until BOTH approve. Tukang approval (SIMULASI button) within 24 h sets the
  calendar lock (P6 `lockedOn` honours `lock`) and is refused when the day is already locked; homeowner within 48 h
  after 3 understanding questions (price, a NOT-included item, what extra work needs); "Minta dijelaskan manusia"
  records a demo request. Missed deadline -> CANCELLED by system, lock released. Deposit unpaid 24 h -> EXPIRED.
  The router sweeps deadlines before every render.
- Escrow (`lib/escrow/`): the 14 states and exact edges of structure.md, audit entry {by, at, from, to, reason} per
  transition, append-only ledger with an idempotency key per movement (replay = no move), never negative. Deposit
  40%, min 150.000, max 1.500.000, totals <= 500.000 full escrow. Escrow screen `#/escrow/<id>` (SIMULASI banner,
  steps, amounts, ledger with keys, audit log). Deposit HELD -> tukang Bekerja on the start date (JK-04).
- Work steps (SIMULASI): start -> handover (SUBMITTED) -> confirm + release (RELEASED -> PAID).
- Change orders (`lib/change-order.js`): no effect until both approve; approved -> top-up -> funded (only funded
  count); de minimis (< 50.000 AND < 15 min) = tukang notes, owner 1 tap (approve + top-up); total <= 50% of the price.
- Cancellation: free before the deposit; after: > 48 h free, 24-48 h 50% of one day's team wage max 100.000,
  < 24 h one day max 200.000; platform 10% of the forfeited money max 50.000, rest to the team; refund row (P8 correction: the 10% applies only to the < 24 h band; 24-48 h is 100% to the team).
- Chat BETA (`pages/chat.js`, `lib/chat.js`, `lib/chat/filter.js`): one thread per order, text + photo, Sent/Read,
  unread badge on the Chat tab, SIMULASI tukang reply. Phones (digits, +62/62/8 prefixes, Indonesian and English
  digit words, mixed) masked until the deposit, also in the list preview; WA / WhatsApp / transfer / rekening flagged;
  warning about losing escrow + warranty, live while typing. Demo contact number shown after the deposit.
- `sw.js` cache `v14`. Tests: `node --test` 70/70 (new `tests/booking-chat.test.mjs`: Properties 1-5 x 200
  iterations, also seeds 1, 7, 42, 99, 2026; each property mutation-checked: gate opened, extra edge, no
  idempotency, no cap, no masking, quiz ignored, button never disabled all fail; units: deposit clamps, deadlines,
  de minimis, cancellation split, no double booking, chat vs price, Working on start date, filter, Scope parts);
  gates 7 and 13 also cover the order / escrow / chat screens; smoke 241/241 (full flow through the router, English
  leak check, every module in sw.js); `node --check` clean on 102 files. Headless Chromium at 390px: the full flow
  from posting (real photo upload) to chat in id + en, light + dark: 37/37 checks each run, zero console messages,
  no horizontal scroll, no text under 12px / weight 500.

### Find a tukang, P6 (`.kiro/specs/find-tukang/`, branch `feat/find-tukang`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built.
  There is no `AGENTS.md` in the repo; steering + STATUS were the sources.
- Pure module `lib/matching/` (filter, inputs, score, rank, calendar, geo, risk, holiday, interest, job).
  Hard filter in order: skill -> service radius (kecamatan centre, `data/places.js`) -> availability on
  every job day (Libur hides entirely; homecoming = Libur up to and including the return date; Bekerja =
  unavailable) -> competence for risky work (height / structure / electrical) -> calendar lock
  (active bookings + seed calendar) -> "Tidak cocok" for that job.
- Score (E-11, exact weights) with every input computed from raw seed facts: P(accept) / P(complete)
  per work class and Response smoothed to the 0.5 prior; Bayesian rating (stars + 3.5x5)/(reviews+5);
  Proximity from ETA; FairPrice from the P4 traffic light vs the P4 median; idle +0.10 / busy -0.05;
  clamped to 0..1. Max 5; position 1 "Pilihan terbaik"; position 3 = exploration slot (newer tukang,
  else the fewest jobs) whenever 3+ pass.
- Cards (`components/match-card.js`) per mockup "2 · Cari Tukang": big photo card first, then 2-up
  cards; per-trade photo (self-hosted copies of the mockup photos in `assets/photos/`, tukang-4 shrunk
  to 800 px / 63 KB; trades without a photo show initials), name, kecamatan + km, plate label
  "Plat D · Kota Bandung", skills, Bayesian rating, jobs done, sample work, day-rate range + traffic pill,
  tonal "Pilih". Kecamatan level only, never a home address.
- Screens: Cari (`#/search`: trade + 7 date chips, max 5 for direct booking), job page (interested
  tukang who still pass, ranked; SIMULASI "Simulasikan jawaban tukang"), Permintaan (only jobs I pass;
  "Saya bisa" once per job, 10 per day, the 11th refused with a message; "Tidak cocok" with a reason
  hides the job and never touches P(accept)), booking (`#/book/<id>?post=|date=` uses the job date and
  days, refuses a booked day, shows holiday +25% and emergency +50% (provisional) separately, only for
  the holiday day, "may decline without penalty"). Worker profile shows the plate label.
- Seeds: 12 kept; 10 new Bandung tukang t13-t22 (Kota Bandung + Kab. Bandung, plate D), raw facts only;
  t19 on homecoming until 2026-11-24; t17 has seeded booked days (20-22 and 26-27 Nov); t18 is brand new.
  Demo homeowner moved to Margahayu Utara, Babakan Ciparay, Kota Bandung (product.md first cluster).
- `sw.js` cache `v13`. Tests: `node --test` 56/56 (new `tests/find-tukang.test.mjs`: 4 properties x 200
  seeded iterations, also run with seeds 1, 7, 42, 99, 2026, and mutation-checked; units: Bayesian,
  holiday rule, homecoming, filter order); smoke 215/215; `node --check` clean on 88 files. Headless Chromium
  at 390px (real OTP login): Cari and a published job's candidate list in id + en, light + dark, the
  holiday booking, the tukang feed and "Tidak cocok": zero console messages, no horizontal scroll, no
  text under 12px or weight 500, no card borders, every photo loaded.

### Automatic work class, P5 (`.kiro/specs/work-class/`, branch `feat/work-class`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built.
- Pure classifier in `lib/work-class/` (`classify.js`, `inputs.js`, `lock.js`, `index.js`). Class =
  duration: under 3 working hours Light, 3 h up to 2 working days Medium, more than 2 days Heavy;
  1 day = 7 h. Duration = base person-days x floor/access factor / team. Base: AHSP-mapped jobs =
  total labour OH of the P4 plan (all four roles); unmapped jobs = units / `perDay` (demo, SIMULASI,
  never labelled AHSP). Heavy conditions make a job at least Medium. Whole-house painting
  (`paint_interior` / `paint_exterior`, new room answer "Seluruh rumah", not in Renovasi) is always Heavy.
- Output: class + hours + days + source + ordered reasons (deciding one first).
- Shown on the review step (card + summary row), on the job page (locked card + history), in
  Pesanan and in Permintaan (class, deciding reason, duration, source).
- Lock: stored on the job at publish with a history entry. Jobs are read through a Proxy that throws
  `WorkClassLockedError` on any edit of the class or history (also from sloppy code / the console);
  every save is checked (`checkSave`): a changed class needs one system recalculation entry and must
  equal what the classifier computes from the recorded inputs. Older jobs get a class once ("legacy").
- Field mismatch (SIMULASI, job page): photo + corrected size -> recalculation appended to the history
  (old record, new record, what changed, photo). Booking from the job is blocked until the homeowner
  and the tukang both confirm they saw it. Survey, Three-Question Test and survey fee unchanged.
- Gates: the meals/survey step follows Medium/Heavy from `lib/work-class/` only; `estimateJob` no
  longer returns a class. A damp wall 3 x 2 m is now Medium (4.2 h), so it gets the meals step.
- `sw.js` cache `v12`. Tests: `node --test` 48/48 (new `tests/work-class.test.mjs`: 4 properties x 200
  seeded iterations, also run with seeds 1, 7, 42, 99, 2026; unit pins Light / Medium / Heavy);
  smoke 199/199. Headless Chromium at 390px: OTP login, mapped (paint_interior 3 x 4 m, team 3 ->
  Medium 10.5 h, AHSP 3.8.11.1) and unmapped (damp wall -> Medium 5.3 h, demo, floor 2 + walk) jobs
  on the review step and in Pesanan; mismatch with a real file upload, both confirmations, history;
  direct edits refused from the console; English + dark job page; zero console messages, no
  horizontal scroll.

### AHSP estimate engine, P4 (`.kiro/specs/ahsp-estimate/`, branch `feat/ahsp-estimate`)
- Spec written Requirements-First (requirements.md, design.md, tasks.md); only its tasks were built.
- Pure engine in `lib/pricing/` (`map.js`, `wages.js`, `engine.js`, `traffic.js`). Coefficients
  come only from `data/ahsp-se47-2026.json` (loaded by `data/ahsp.js`, never copied or edited).
  Breakdown: labour per item and role (OH = coefficient x volume, cost = OH x daily wage),
  kenek as its own line, transport line, materials (coefficient x volume, rounded up to whole
  packs: cement 50 kg bag, paint 5 kg pail; bricks by the piece; sand per m3), equipment when
  listed, totals per tier (Hemat / Standar / Premium) and wage band (low / mid / high).
- Harian and Borongan are both computed from AHSP (Borongan = sum of OH x wage; Harian =
  whole working days for the team on site + supervision OH). Fixes "Borongan reuses the
  Harian demo figure" for mapped jobs.
- Wages from seed tukang only: builders with a matching skill (else all builders), head
  builders, foreman; low = min, mid = median, high = max, reason shown. Kenek = seed helper
  rate clamped to 65-85% of the builder wage (floor 65%).
- Traffic light (D-03): green 80-120%, yellow 70-<80%, red <70% blocked, premium >120% up to
  200%, above 200% blocked; bands shown as rupiah ranges on the estimate.
- Prices older than 30 days are marked "belum terverifikasi", left out of the total, and the
  excluded amount is shown.
- Screens: summary step shows the AHSP card (codes, volume, tier chips, labour, materials,
  excluded, both totals, bands); sticky total = chosen pay system + tier. Design step asks
  "ceiling list?" (ceiling_new / ceiling_damaged) and "wood or metal?" (paint_wood_metal).
  The published job stores an AHSP snapshot; the job page and the Pesanan card show it.
  Unmapped jobs keep the SIMULASI demo estimate.
- Mapped jobs: paint_interior (3.8.11.1 / 3.8.10.1, + 3.8.2 when the condition is faded,
  peeling or damp/mould), paint_exterior (3.8.11.2 / 3.8.10.2), ceiling_paint (3.8.20.1, or
  3.8.20.2 for terrace / yard), paint_wood_metal on wood (3.8.4), brick_wall and fence_wall
  (3.6.1.8), wall_plaster and wall_crack (3.7.4 + 3.7.8), floor_tiles and broken_tiles
  (3.9.8.4, or 3.9.8.6 for 40x40), bathroom_tiles (3.10.1.4), ceiling_new and ceiling_damaged
  (3.5.2.2.1, + 3.5.2.6 per metre of perimeter with a list), door_install (3.11.1.11 + 3.11.3.4).
- Belum terverifikasi (no verified AHSP item; demo estimate, never in an AHSP total):
  floor_screed, door_repair, window_repair, wall_shelf, damp_wall, tile_grout,
  gypsum_partition, small_repairs, debris_hauling, furniture_assembly, and paint_wood_metal
  on metal.
- Worked example (verified in the browser): paint_interior, one 3 x 4 m room, old wall ->
  42 m2 of wall, 3.8.11.1 labour 0.0500 / 0.0500 / 0.0050 / 0.0017 OH per m2 (2.1 / 2.1 /
  0.21 / 0.0714 OH), materials 0.120 kg primer (5.04 kg) + 0.180 kg interior paint (7.56 kg
  -> 2 x 5 kg pails).
- `sw.js` cache `v11`. Tests: `node --test` 41/41 (new `tests/pricing.test.mjs`: 5 seeded
  properties x 200 iterations, also checked with 40 other seeds; unit pins for 3.6.1.8 and
  3.8.11.1; worked example); gate 7 now also scans AHSP screens in id and en; smoke 184/184.
  Headless Chromium at 390px, id and en, light and dark: full posting to Pesanan, zero
  console messages, no horizontal scroll.

### Guided posting, revised P3 (`.kiro/specs/guided-posting/`, branch `feat/guided-posting-revised`)
- Spec revised Requirements-First (requirements.md, design.md, tasks.md); v1 stays
  in `.kiro/specs/archive/guided-posting-v1/`. Only the tasks of the revised spec
  were built.
- Flow `#/post?step=...`: screen 0 Paket (Renovasi / Finishing / Perbaikan; "build
  from scratch" opens a referral to the SBU partner directory, Phase 2) -> Renovasi
  check (Three-Question Test + One Room, One Floor; one yes = referral) -> 6 trade
  cards with the final icons and an example line -> job catalog (`data/catalog.js`,
  24 jobs, common first, "See all" + search) -> work type -> photo (required for
  repair / replace / demolish / don't know) -> room and floor -> size (diagram,
  presets, "don't know — ask the tukang to measure") -> trade-specific condition ->
  material tier per material (example brands + drawn tier picture) -> design (only
  where it matters) -> Harian / Borongan (Borongan locked unless type, size and
  condition are known) -> team 1/2/3 with "Saran sistem" -> date (tomorrow..+60 days)
  and arrival window -> access and location -> meals and survey (Medium/Heavy only)
  -> 12-line expandable summary (SIMULASI, demo estimate, not AHSP) -> publish.
- Leaking roof -> Phase 2 Roofing, clogged drain -> Phase 2 Plumbing, power out ->
  certified partner directory. They are redirect rows and search hits only; they
  never become a draft job or a post (property-tested). Old v1 links redirect too.
- Survey (Rp50.000 proposal, prepaid, deducted if the job goes ahead, still paid if
  a load-bearing wall is found) is mandatory for Renovasi and for any "don't know"
  on type, size, condition or the Renovasi check. Booking from that job is blocked
  until the survey is done (simulated "Pay survey" then "Mark survey done").
- Published jobs (`mytukang:jobPosts`) are listed in Pesanan with their status
  (Menunggu survei / Survei dijadwalkan / Mencari tukang) and counted in the
  Pesanan badge. Auto-save: one draft in `mytukang:postDraft`, saved on every tap.
- Nav: floating frosted pill per mockup, 4 tabs with icon + label per role
  (Beranda / Cari / Pesanan / Chat; tukang Beranda / Permintaan / Pesanan / Chat),
  final icons copied to `assets/icons/`. Owner correction applied in the app, the
  mockup and design.md: bar 64px, padding 6px, indicator 56x32, icons 24px. Akun
  opens from the header avatar. New tab `#/requests` (matching open jobs, read-only).
- Availability (JK-04, `lib/availability.js`): Tersedia / Bekerja automatic, Libur
  manual only (switch on tukang Home). Libur hides the tukang from "Tersedia Hari
  Ini" (new Home row) and from matching; Libur switched on during a job waits for
  handover. Booking detail has "Start work" / "Handover done" (SIMULASI) to drive it.
- `sw.js` cache `v10`. Tests: smoke 180/180; `node --test` 26/26.
- Browser QA (headless Chromium via Playwright, real OTP login 123456, real file
  upload): full posting Perbaikan > Cat > Cat dinding ruangan to the summary,
  reload restores the step, publish, job listed in Pesanan with "Mencari tukang"
  and badge 1; the 3 problems searched and redirected; nav measured against the
  mockup in light, dark and Halloween (same computed height, padding, background,
  blur, indicator size and colour, icon size and file, label size/weight/colour,
  badge); availability walk-through (Tersedia -> Libur -> hidden from the row and
  Requests notice; start work -> Bekerja; Libur during the job -> still Bekerja
  with the pending note; handover -> Libur; switch off -> Tersedia); English and
  320/390px on 10 routes: no Indonesian words, no horizontal scroll, no label wider
  than its tab. Zero console errors or warnings in every run.

### Guided posting v1 (superseded, `.kiro/specs/archive/guided-posting-v1/`)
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
- Project owner: review PR #34 (Direction C) with `docs/shots-c-app/` next to `mockup/directions/shots-c/`; ratify or change the §3.29 classification table; decide the open items listed in its "Harsh review" (200% worker nav label, partner directory examples, danger button, Penilaian Pemilik stars, per-route JS growth).
- Direction C, out of scope by the brief §5c: the posting-wizard step audit; the leaderboard emptiness question; the waitlist feature itself (its §3.5 empty-state copy is in scope in P4); "Pesan lagi", "tukang kembali tanggal X" as a feature, auto-match, GPS check-in, kenek receipt, Dana Darurat claims, account recovery, voice note (except what the drawn mockups already show); the seventh trade (electricity and plumbing as house parts); a house metaphor for the worker side.
- Project owner: review draft PR #35 (`fix/owner-decisions-audit-22nov`, A1–C plus the S-14 / S-34 follow-up) with `docs/shots-c-app/`. The §3.29 table now lists S-14 and S-34 in the homeowner Service row's "(a warning first, then a strike)" group (owner-approved text edit, 22 Nov 2026; nothing else in the Final changed), matching §1.15 and the code.
- Direction C research follow-up: the `<meta name="text-scale">` opt-in needs rem-based type first (design §15).
- Direction C follow-up (Q1): switch the rate-light / offer median to the Final's seed cell median Rp140.000 (D-05, AD-06) until a cell is filled; today it is computed from the seed tukang.
- Project owner: review PR `feat/design-audit` (Akun index, palette tokens, Halloween hero) at 360 / 390 / 412 px in all three
  palettes; decide (13) / (14) on the Beranda cards and `#/worker` (add completed jobs + distance), and the red nav badge.
- Project owner: confirm D2 (B-27 demotion 30 days per the Final vs 90 days in the P12 brief) and D4 (the guarded
  HELD -> RELEASED retry edge); review PR `feat/p12-residuals` at 360 / 390 / 412 px.
- P12 open: G-19 sub-jobs, G-12 extra-day kenek pay, Channel C payout, B-21 strike recovery, S-13, same-day
  Tier 2 scheduling, the Beranda location line.
- Reviewer: review PR `feat/flow-simplification` at 360 / 390 / 412 px, id + en, light + dark.
- P11 open: JavaScript per logged-in route is 427-594 KB (budget 300 KB). Next step would be per-screen
  dictionaries with a key manifest per page; it needs a design that cannot show raw keys.
- Reviewer: review PR `feat/leaderboard-escrow` at 390px (light, dark, Halloween). Decide the P9 proposals below.
- Reviewer: review PR #23 (P9 + R2) at 360/390/412 px, light/dark, id/en. Decide the R2 proposals: stage count
  (2, or 3 from 3 work days), the kenek share released at a dispute (§3.6 reading), the first-job rule (the first
  order that is not ended without a deposit).
- P9 open: CSS is now about 53 KB (budget 50 KB; 47.5 KB before P9). Trim or accept.
- Reviewer: review PR `feat/role-clarity` at 390px (light, dark, Halloween). Decide the open points below.
- Needs decision: the nav pill padding 6px (owner correction 2026-11-19) is off the new 4/8 grid; kept, and named as
  the one exception in gate RC-2. 4px would keep the 64px bar.
- Needs approval: sample jobs for tukang mode (4 jobs, owners, places) and the plain-language copy / explanations.
- A tukang-mode Pesanan / Chat stays empty in the demo until a real second party exists (by design now).
- Reviewer: review PR `feat/completion-review` at 390px; approve or change the P8 proposals below (checklist items,
  dispute reasons, Penilaian Pemilik questions and facts, balance-at-release).
- Dispute resolution screens (RESOLVED_RELEASE / REFUND / SPLIT), warranty claims (`order.claim` is only read), and
  the tukang-mode Pesanan view of completion and reviews as a real second device.
- Reviewer: review PR `feat/booking-chat` at 390px; approve or change the P7 proposals below (quiz questions,
  NOT-included list, offer range, demo contact number).
- Disputes (DISPUTED / RESOLVED_*) exist in `lib/escrow/` but have no screen yet.
- Platform fee (10% of team wage, cap 500.000, first job 0%) is still "not decided" on screen (`FEES` null in config);
  product.md has the binding numbers. Kenek sub-escrow, payout T+1, warranty retention: later sessions.
- The tukang side of approvals, change-order approval and offers is simulated on the homeowner's screen; a real
  tukang-mode view of orders is a later session. Review (double-blind) is next in the core flow.
- Reviewer: review PR `feat/find-tukang` on a 390px phone; approve or change the matching proposals in
  `MATCHING` (lib/config.js): prior weight 5, default radius 10 km, ETA 1.4 x road / 20 km/h / 60 min,
  load window +-7 days (busy = 4+ days), exploration < 10 jobs, FairPrice yellow/premium 0.5, risky jobs.
- Seed calendar (t17) and homecoming (t19) dates are fixed in Nov 2026; move them before a later demo.
- "Saya bisa" on the job page needs the tukang side or the SIMULASI button; no push/notification yet.
- Collusion cap (3 jobs per owner-tukang pair / 90 days) is not applied to the rating yet.
- Reviewer: review PR `feat/work-class`. Decide the calibration below (team size vs the 3 x 4 m room)
  and the proposals in `WORK_CLASS` (walk +10%, heavy-condition list).
- Steering: tech.md "Work class (automatic)" still describes the 0-100 score; P5 implements the brief's
  duration rule. Admin to update tech.md (not changed in this PR).
- Suggest the team from the AHSP labour (not the demo scale), so the class and the team agree.
- Recalculate the price snapshot after a field mismatch (only the class is recalculated now).
- Use the class for the inspection timer, warranty and dispute days (product.md).
- Reviewer: review PR `feat/guided-posting-revised` on a real phone (390px), light,
  dark and Halloween; approve or change the demo catalog and brand examples.
- Reviewer: review PR `feat/ahsp-estimate`; decide the transport rate per person per day
  (`PRICING.transportPerPersonDay`, null now) and the open AHSP decisions below.
- Seed prices are dated 2026-11-10..2026-11-19, so they start to go stale from 2026-12-11
  (all but p03 are stale after 2026-12-19). Refresh them before any demo after that, and add
  example prices for primer, exterior / ceiling paint, coloured cement, nails, wood glue,
  GRC board and gypsum list, so mapped jobs get a complete material total.
- Verified AHSP items for the "belum terverifikasi" jobs.
- Send a published job to tukang ("Saya bisa"), edit or cancel a published job,
  chat unread counts for the Chat badge, Akun drawer, bat flight on tab switch.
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
- P11 needs approval: decision order on the order screen (homeowner approval before the SIMULASI tukang approval);
  the Scope summary is 3 lines (what, total, finish date); "Tawar harga" is its own screen; the change-order title
  in id is "Perubahan resmi (change order)" so the ratified explanation applies; tier discs show the tier initial.
- P11: terms of the 7 ratified pairs may appear on a surface (explained on the same screen); the 5 role-clarity
  terms stay in detail layers (role-clarity C1), except Final-fixed text.
- P9 needs approval: stage plan (stage 1 = deposit; then 1 stage for 1-2 work days, 2 stages from 3 days; max 3).
- P9 E-22: the pair cap for the gate runs over the pair's whole history and across skills (it is about the
  homeowner-tukang pair, as for ratings in P8); the gate itself counts jobs in the board's skill. A tukang with zero
  eligible jobs is off the board too (it is below the gate) and shows "Tukang Baru" + 50 on its profile.
- P9 needs approval: leaderboard smoothing 3 pseudo-jobs per component; responsiveness = Scope approval delay (full
  marks at once, 0 at 24 h); honesty = paid out <= agreed price + funded change orders and no open change order;
  warranty/disputes = no dispute and no claim; "Tukang Baru" = never a paid job (any skill, any time).
- P9: public reputation is read from the homeowner side of the device (`getAs`, aggregate only) so both roles see
  the same board; role-scoped lists are unchanged.
- P9: the P8 `balance` row (needs approval in P8) is now only for orders stored before P9.
- role-clarity: per-user state is role-scoped in `lib/store.js` only; shared keys are listed in `SHARED_KEYS`.
- role-clarity: technical terms only inside detail layers, explained by the router's `explainLayers()`.
- P7: the calendar lock starts at the tukang's approval (brief: "Approval sets the tukang's calendar lock") and ends
  on cancel / expiry / an accepted offer. Two pending orders for the same day may exist; the second tukang approval
  is refused.
- P7 conflict resolved and closed in P8: product.md now states the Keputusan Final v1.1 split (90% team / 10% platform
  dues max Rp50.000 per incident; fee refunded in full; work pay and other compensation 100% to the tukang).
- P8 (corrected, Keputusan Final C-01): the auto-release timer follows the work class (24/48/72 h), as product.md says.
- (Superseded by Keputusan Final v1.1 round 2 / R1: 90/10 at every tier.) P8 (corrected, B-12): mid-band cancellation compensation goes 100% to the team; the 10% platform dues (cap
  Rp50.000 per incident, A-19) apply only to the late band (B-13) and ghosting / arrival forfeits (B-15).
- P8 needs approval: the balance not yet in escrow (only the deposit is funded until stage funding exists) is
  recorded as funded at release (`balance` row, key `<id>:balance`), so the team gets the whole deal and the hold is
  exactly 10% of the team wage. Remove when stages are funded before work.
- P8 needs approval: checklist items per trade, dispute reasons, Penilaian Pemilik questions ("site ready", "work
  again"), facts definitions, max 6 before / 4 dispute photos, note 500 chars, the tukang signs at submission.
- P8: a dispute is only possible before the class deadline; the homeowner cannot confirm after it ("late").
- P8: the collusion cap is greedy over counted jobs (any 90-day window <= 3 per pair); it applies to the rating
  only, not to the completed-job count.
- P7: EXPIRED and the RESOLVED_* states are terminal (no edge out); auto-cancel at an approval deadline is
  DRAFT -> CANCELLED by `system` with no money movement.
- P7 needs approval: "Tawar harga" only before both approvals (MENUNGGU_DEPOSIT -> DRAFT is not an allowed edge);
  range 70-200% of the booked price; deadlines stay those of the booking.
- P7 needs approval: change orders only in HELD / IN_PROGRESS; a de minimis 1-tap approval also tops up the escrow.
- P7 needs approval: direct bookings (from Cari) get the class from duration (days x 7 h) for warranty / inspection.
- P7: the deposit minimum (150.000) never applies with the 500.000 full-escrow rule (40% of 375.000 = 150.000);
  tested with the rule switched off.
- P6: Bekerja on the requested date = unavailable (replaces the earlier "needs approval: Bekerja stays
  visible"). Mudik = the tukang's own dated Libur, bookable from the day after the return date.
- P6: availability, competence and the calendar lock are checked on every day of a multi-day job.
- P6 needs approval: "Tidak cocok" is the tukang's answer in Permintaan (P(accept) is the tukang's
  acceptance); the homeowner has no "Tidak cocok" on the cards.
- P6 needs approval: the day-rate range is `dailyRate`..`rateMax` (seed); the traffic light uses its
  midpoint against the P4 median. Holiday/emergency amounts use `dailyRate` and are not added to the total.
- P6 needs approval: job location = the homeowner's home kecamatan (no address picker yet); "other
  location" uses the same point.
- Needs decision (work class calibration): the 3 x 4 m room repaint (42 m2, 4.48 OH) is Medium only
  with a team of 3 (1.49 days). With the suggested team of 2 it is 2.24 days = Heavy; with a faded or
  peeling wall (3.8.2 washing, +6.6 OH) it is Heavy for any team. The unit pin uses a team of 3.
- Work class: "total labour OH" = all four AHSP roles (Pekerja, Tukang, Kepala Tukang, Mandor), as the
  brief says. The P4 Harian days count only on-site roles (tukang + kenek), so the two day figures differ.
- Needs approval: access "walk" adds 10% to the duration; cracks_large, rotten, many_broken, sagging
  and heavy make a job at least Medium; floor factor reuses the posting 15% per extra floor.
- Needs approval: whole house is a room answer ("Seluruh rumah") for interior/exterior painting only,
  never in Renovasi; the estimate still prices the measured walls.
- The field-mismatch recalculation adopts the new class at once (recorded), and work is blocked until
  both parties confirm. Booking is the "work continues" gate in the demo.
- Needs approval (AHSP): "painted before" is derived from the condition (faded, peeling,
  damp/mould = painted; unknown = old wall, no washing), no extra question.
- Needs approval (AHSP): door geometry 0.80 x 2.10 m leaf (1.68 m2) + 5.0 m frame per door;
  one wood item = one door-sized leaf painted on both sides (3.36 m2) (`AHSP_GEOMETRY`).
- Needs approval (AHSP): 60x60 and wood-look tiles use the 30x30 item 3.9.8.4 (the brief's
  default); 3.5.2.2.1 (GRC board) is used for every ceiling design incl. gypsum and PVC;
  3.11.1.11 is "making a panel door leaf" and is used for every door design.
- AHSP median for the traffic light = mid-wage total of the chosen pay system and tier.
  Harian team split: kenek count = round(team x kenek OH share), at least 1 tukang.
- Seed price dates (data/prices.js): every row moved to a mid-November 2026 spread
  (2026-11-10..2026-11-19), because the demo list was made then. Prices are unchanged.
  Exception: p03 (red brick) stays at 2026-10-15 as the one deliberate stale example, so the
  "belum terverifikasi, left out of the total" path stays visible on the brick wall / fence
  wall estimate (3.6.1.8). It was chosen because it is not a painting price.
- Transport per person per day is null (no seed figure exists; no number invented).
- Revised posting: one draft at a time (`mytukang:postDraft`), posts in
  `mytukang:jobPosts`; v1 drafts/posts are ignored. Class Light/Medium/Heavy is
  the demo scale of the estimate until the AHSP session.
- Needs approval: the job catalog (24 jobs), condition lists, design options and
  example brands in `data/catalog.js` / i18n are proposals.
- Needs approval: nav badge number is 12px, not the mockup's 11px, because
  design.md and gate 5 set 12px as the minimum text size.
- Needs approval: sticky action bars sit 102px above the bottom (16px clear of the
  corrected 64px bar); the brief only gave bar/indicator/icon numbers.
- Needs approval: a tukang who is Bekerja stays visible in matching; only Libur
  hides (the rule says Libur takes effect after the job).
- Tests: gate 4 now scans app code only (it failed on main because of the approved
  mockup's own `build-preview.mjs`); gate 8 allows the final trade icon images.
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
- Nav (revised P3, replaces the 5-item nav): 4 tabs per role, Beranda · Cari · Pesanan · Chat
  (tukang: Beranda · Permintaan · Pesanan · Chat); Akun from the header avatar; no centre FAB.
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
- design-audit: tukang Akun index 1,316 px (target roughly 1,300). CSS 58,766 bytes (budget 50 KB).
- design-audit: mistakes (13) and (14) remain on the Beranda tukang cards and the `#/worker` head (see Done).
- P11: logged-in routes download 427-594 KB of JavaScript (budget 300 KB); login 174 KB. CSS 54 KB (budget 50 KB).
- P9: CSS about 53 KB raw (budget 50 KB). Total JavaScript about 688 KB raw (budget 300 KB).
- P9: earnings sample penalties are fixed to days 10 / 15; in a month where those days come after today they are not
  shown. The tiles show amounts rounded to whole thousands (exact amounts in the label and the sheet).
- P9: the long skill chip list on the leaderboard (Kota Bandung has 15 skills) pushes the board down.
- R1 code drifts: fixed in R2 (deposit minimum, mid-band split, 11 Scope parts, "Disarankan", catalog attribution).
  Still open: themes — the app ships 3 palettes + a Halloween toggle; design.md counts 4 themes x 2 modes = 8.
  (design-audit: all 3 palettes now recolour every surface in both modes.)
- R2 known gap (G-19, sub-jobs): not built. A post is one job of one trade, so no order has several trades to split
  into sub-jobs with their own price and release; the stage machinery would carry it once multi-trade packages exist.
- R2 known gap (F-18 retry): fixed in P12 (guarded HELD -> RELEASED edge, one retry).
- R2 known gaps: no Channel A/B chooser on the posting screen (BH-02 default only); strikes are still records on the
  order (no Strike entity; the B-27 ladder is applied since P12); suguhan is not part of FairPrice's total yet.
  Transport, Tier 2 booking and mediation were built in P12.
- R2: posts stored by earlier builds keep the old work-class keys (ringan/sedang/berat) and are not migrated.
- R2 note for the project owner: the task list named "K3" (SIMULASI labels) and "K9" (enum rename); in the Final,
  K-3 is "Demo categories" and K-9 is "Plat B". The work followed the task text (§3.28 for SIMULASI). Reported.
- R2: CSS about 53 KB raw (budget 50 KB); total JavaScript about 770 KB raw (budget 300 KB).
- R1 note for the owner: A-18 names "main partner down >24 hours" as the DOKU trigger while §3.14 names "payout
  delayed >3 working days"; product.md states both. Reported, not resolved (Edition note).
- role-clarity: total JavaScript is about 625 KB raw (budget 300 KB). Lazy-load decision still open.
- role-clarity: the booking confirmation lead still names the day rate even when the price comes from the job
  estimate (older copy, unchanged).
- P8: total JavaScript is about 601 KB raw (522 KB after P7; budget 300 KB), mostly i18n copy. Lazy-load decision
  still open.
- P8: order ids come from the booking millisecond (`makeBooking`), so two orders made in the same ms overwrite each
  other; tests use distinct times. Use a random suffix later.
- P8: before/after photos are 640 px JPEG data URLs in localStorage; many orders with photos can fill the storage.
- P8: a real `capture` camera and GPS are not used; stamps are the time + the kecamatan centre (labelled demo).
- P8: the browser check used Playwright route interception (no local web server could run in the sandbox), so the
  Service Worker was not active during it.
- P7: total JavaScript is about 481 KB raw (budget 300 KB; ~418 KB after P6). Needs the lazy-load decision.
- P7: the Inter subset has no "→" glyph (it showed as a box); the audit log uses words instead. Check other
  non-Latin-1 symbols in copy.
- P7: the order screen in DRAFT is long (open Scope above the deposit card); a sticky deposit bar may read better.
- P7: chat photos are data URLs in localStorage (IndexedDB later); a few large photos can fill the storage.
- P6: adding the Bandung seeds moved the P4 wage medians for painting (230k), tiling and carpentry
  estimates (brick wall stays 300k). Total JavaScript is now about 418 KB raw (budget 300 KB).
- P6: many seeds have no booked days, so the idle boost puts the best ones at the 1.0 cap; ties are
  broken by completed jobs, then id.
- P6: the 2-up cards hide the "n work photos" text (thumbnails stay; the count is in the aria-label).
- The mockup's bat flight on a tab switch is not ported to the app nav.
- Material tiers show a drawn tier picture, not a product photo (no licensed
  product photos in the repo). Timber, door sets, hardware and gypsum board are
  not in the example price list and show "not in the example price list".
- Borongan still uses the demo estimate for unmapped jobs (mapped jobs use AHSP).
- AHSP data gaps (data/ahsp-se47-2026.json, not edited): 3.9.8.4 / 3.9.8.6 / 3.10.1.4 list no
  tile, 3.5.2.2.1 lists no board or frame, 3.11.1.11 / 3.11.3.4 list no timber. The extract
  may be missing the main material rows; check against the official PDF.
- Most AHSP materials have no example price (primer, soap, exterior/ceiling paint, nails,
  wood glue, coloured cement, gypsum list), so material totals are partial; the lines show
  "not in the example price list".
- Example cement brand "Local cement 40 kg" conflicts with the 50 kg bag used for rounding.
- Team suggestion still uses the demo scale (it can grow with the area), so with the suggested team a
  slightly bigger job can get a lower class; Property 2 holds for a fixed team.
- `data/ahsp-se47-2026.json` says extracted "2026-11-20", one day after this session.
- "Tersedia Hari Ini" and the Home tukang cards still use initials avatars, and
  the Home trade grid still uses Lucide icons (posting trade cards use the final icons).
- Total JavaScript is about 362 KB raw after P5 (budget 300 KB; 286 KB before P4, ~330 KB after P4). Gzipped it
  is about 116 KB. Needs a decision: lazy-load the AHSP card and copy, trim, or measure gzip.
- Guided-posting estimates use simple demo productivity figures, not AHSP.
- Home's search bar no longer takes typing (it opens Cari). Typed search is one
  tap away on Cari.
- Pressing Back from the success screen opens a new empty draft at the package
  step, because the finished draft was deleted.
- The photo was tested with a generated JPEG; the real phone camera and gallery
  picker are not checked.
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
- PR #6 — steering verified by Admin: pending.
- Next: P3-revisi — only after Admin verifies the Step 0 steering PR.
- Decisions locked: Keputusan Final v1.0 + skill v1.3.

## Mockup redesign v2 (2026-11-18, branch `mockup/redesign-v2`)
- Done: `mockup/index.html` rebuilt (10 screens at 390px, pilot Beranda + Cari Tukang first) on the v2 design system: tinted cards + soft shadow without borders, new bottom nav, avatar-only header, one ID/EN toggle, sticky action bars, Halloween as a theme variant with 8 function-tied animations. `.kiro/steering/design.md` extended with the v2 rules (spacing, radius, elevation, type, component recipes, final Halloween plan, verification loop). No app code changed.
- Known gap: the sandbox had no external network, so the 5 reference screenshots, 4 Unsplash photos, 4 Illust Center PNGs and the SVG Repo crescent moon were NOT downloaded. Paths are wired (see `mockup/README.md` → Assets); drop the files in and they show without code changes. Only `cat-redeye.svg` (verbatim from the brief) is present.
- Next: add the missing assets and references, re-screenshot and compare against the references, then get the project owner's sign-off before porting to the app.
