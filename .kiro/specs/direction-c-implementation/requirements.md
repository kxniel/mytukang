# Direction C Implementation: Requirements (Feature Spec, Requirements-First)

Spec: `direction-c-implementation`. Branch: `feat/direction-c-implementation`.
Deliverable: one pull request, not merged by the agent.

Seed: the project owner's "Brief — Direction C Implementation Session (MyTukang),
Revision 3" of 21 Nov 2026, reproduced verbatim in Appendix A. Where this document
and Appendix A differ, Appendix A governs and this document is fixed. Section
references written "brief §n" point to Appendix A; "Final §n" points to
`docs/keputusan-final-mytukang-v1.1-en.md`; "FM §n" points to
`docs/direction-c-feature-map.md`.

Notes:
- The repo is English only. Words in quotes are UI strings; they live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`. Indonesian strings quoted here are
  Indonesian UI strings.
- No framework and no build step are introduced (brief §2 OPEN).
- Every requirement below names the phase (P0–P6, brief §3) in which it lands.
  Tests for a screen or rule are written or rewritten in the same phase as the
  change they cover, never earlier.

## Requirements-stage verification (21 Nov 2026, main at 2d0112c)

Run in the Kiro sandbox before writing this document:
- `node --test`: 162 tests, 161 pass, 1 fail (`Gate 2: filled buttons use the
  primary token only`). Matches brief §0.
- `node tests/smoke.mjs`: 296 `OK` lines, exit 0. Matches brief §0.
- `css/app.css`: 58,766 bytes. Matches brief §0.
- `tests/gates.test.mjs`: `APP_CODE` is defined at line 20; the Gate 2 loop over
  `CODE` is at line 98. Matches brief §0.
- Final rule codes cited by the brief (B-18, B-19, B-21, B-23, B-27, B-28, S-02,
  S-07, D-01, D-05, D-06, AD-06, G-19) all exist in the Final. Final §3.28 is the
  last §3 subsection, so §3.29 is free. Final §4.8 holds the banned words and the
  "written reason + right of rebuttal" deactivation rule.
- Per-route JS sizes and the browser check are not measured yet; both happen in P0.

Observation for the design stage (not a contradiction): Final §3.5 says worker
earnings "move to the drawer"; the app has no drawer and keeps Penghasilan in
Akun. The C mockups also have no drawer. This is recorded as a
"Decisions I had to make" item, not changed.

---

## R1. Baseline and honest reporting (P0, applies to all phases)

1. THE SESSION SHALL record the brief §0 baseline in `docs/baseline.md`: unit
   test totals (162 / 161 pass / 1 fail), smoke totals (296/296, exit 0),
   `css/app.css` raw size (58,766 B) and the per-route JS raw sizes measured with
   the P11 method (`.kiro/specs/flow-simplification/`).
2. THE SESSION SHALL change the Gate 2 `class="btn…" style=` loop in
   `tests/gates.test.mjs` to iterate `APP_CODE` instead of `CODE`. No mockup file
   is edited to satisfy any gate.
3. Before P0, THE SESSION SHALL attempt to install the Playwright Chromium build.
   IF the network blocks it, THEN the PR SHALL say so and mark the browser check
   NOT RUN. The same rule applies to `tests/c-check.mjs` (R25).
4. THE SESSION SHALL never report a check as green without having run it.
5. After the P0 commit, THE SESSION SHALL push the branch and open a draft PR into
   `main`. Every later phase SHALL end with all unit tests and smoke green and a
   commit on the same branch.

## R2. Scope and the coverage rule (all phases)

1. THE SESSION SHALL apply Direction C ("Rumah") from `mockup/directions/c-full/`
   and FM §4, §8 and §11 to the whole live app.
2. The route list for every check is the route table in `lib/router.js` plus the
   account sub-pages under `#/account/`; parameterised routes are exercised with
   seed ids.
3. Route merges from FM §4.2 are part of the design: the booking flow lives
   inside the scope screen, and escrow detail lives inside the order detail
   screen.
4. A drawn screen SHALL match its mockup, except where a higher-precedence source
   (R3.1) requires a deviation; each deviation is listed in the PR.
5. Undrawn screens and states (the list in brief §1) SHALL use the existing C
   components only, with no new component. Each is listed in "Decisions I had to
   make" with a screenshot.
6. Posting steps 2–18 SHALL receive the C tokens and the app shell only (owner
   decision), and each SHALL be flagged in the PR as "token-and-shell only".
7. IF a screen cannot be converted under R2.4–R2.6, THEN it SHALL be STOPPED: its
   pre-C implementation stays untouched (never half-converted) and it is listed
   in the PR and STATUS.md as not converted, with the reason.
8. Items in brief §5c are out of scope and SHALL be listed under Next in
   STATUS.md (R27).

## R3. Precedence and locked items (all phases)

1. WHEN sources conflict, precedence SHALL be: the Final > accessibility floors >
   the drawn mockups > the FM prose.
2. WHERE a mockup colour fails an accessibility floor, THE SESSION SHALL deepen
   the token minimally until it passes and record old → new in the PR.
3. THE SESSION SHALL flag every other contradiction in the PR and SHALL never
   resolve one silently against the Final.
4. THE SESSION SHALL NOT change any business rule or number in the Final, except
   the §3.29 addition and Status-line clause of R4.
5. The locked composition SHALL be kept: house menu with labelled 48px pins plus
   the plain 2x3 trade list under it; cream/terracotta system; docked navigation
   (owner 3 tabs Rumah/Pesanan/Chat; worker 4 tabs per Final §3.5); pill buttons;
   the resident characters (ginger house cat daily, the same house haunted at
   Halloween); the mini-house glyph on job surfaces; radius 999 / 24 / 12 / 50%
   per FM §8.5.
6. Renovasi SHALL be reached from Posting Paket only, never from a part of the
   house.
7. Contrast floors SHALL hold for every text class in every one of the six
   appearance states: body ≥7:1; meta ≥7:1; link, tag and avatar-initial text
   ≥4.5:1; button labels ≥4.5:1; control edges ≥3:1. No text under 12px or under
   weight 500. Every touch target ≥48x48px. No horizontal overflow at 360/390/412px.
   Layout intact at 200% text.
8. Exactly two animations SHALL exist, both new in the app and both disabled under
   `prefers-reduced-motion`: (1) house pin press feedback; (2) the ghost peeking
   from the attic of the drawn house, Halloween only, one slow cycle with a long
   pause. No resident appears where the house is not drawn. The substitution for
   the FM §5.2 ghost-peek/bat pair is recorded in the PR and STATUS.md.
9. The 14-pair surface glossary, the banned words (Final §4.8 plus "daftar
   sebagai"), SIMULASI/DEMO labelling, and the surviving Halloween placement rules
   (never on buttons, prices, warnings, text, faces; never touching the top edge)
   SHALL hold. Where an exact string differs between design.md and a drawn mockup,
   the mockup string wins.

## R4. The Final addition (P1)

1. THE SESSION SHALL add "§3.29 Account sides and cross-side sanctions (ratified
   21 Nov 2026)" to the Final, containing the R6–R11 account model and the
   brief §4.2 sanctions model.
2. THE SESSION SHALL add an "Amendment of 21 Nov 2026" clause to the Status line.
3. The Final diff SHALL touch only the new section and the Status line.
4. §3.29 SHALL state that it interprets Final §1.2 and §1.15 and that, on any
   conflict, §1 governs (Final Rules of use).
5. §3.29 SHALL contain a table classifying every sanction code in Final §1.2 and
   §1.15 into exactly one of: fraud, service, safety/permanent closure. The table
   SHALL be labelled "proposed by the implementation session, pending owner
   ratification" in the Final and in the PR.
6. IF a code cannot be classified with confidence, THEN it SHALL be left out of
   the implementation and listed in the PR as unclassified. No classification is
   guessed.

## R5. Documents and steering (P1, design.md token table in P3)

1. THE SESSION SHALL rewrite `.kiro/steering/design.md`:
   - KEEP, rewritten for C: the bilingual rule; the DEMO/SIMULASI rules with exact
     strings (mockup strings win); nav labels and aria-labels; the R3.9 Halloween
     placement rules; the R3.7 accessibility numbers; the verification loop.
   - DELETE: Midnight Violet, the user palettes, the floating nav, the 24-screen
     list, the character placement table (including "at most 2 characters per
     screen region"), the 8 animations.
   - State that the token source of truth is code (`lib/tokens.js`, mirrored in
     `css/app.css`, test-enforced by design-audit R5) and that design.md lists the
     same values without being test-enforced.
   - State that Kontras tinggi has three token sets, one per appearance.
2. The design.md token table SHALL be written in P3, when the tokens exist, with
   every Gelap and Kontras tinggi pair measured by `lib/contrast.js`; the
   measurements also go in the PR.
3. THE SESSION SHALL amend `.kiro/steering/structure.md`: entity 1 ("two roles" →
   "one or two sides"); entity 2 (add `rateUpdatedAt` and the NIK anchor); lines
   10–11 (chat BETA; bottom-nav; demo badge); entity Strike (add the side scope of
   R11).
4. THE SESSION SHALL amend `README.md` lines 16–21 (roles, palettes, Midnight
   Violet, the Cari tab reference) and line 32.
5. THE SESSION SHALL amend `.kiro/steering/testing.md` where it prescribes "both
   modes (light + dark)" to the six appearance states of R15.
6. THE SESSION SHALL add STATUS.md notes for P1 (full STATUS.md requirements in R27).

## R6. Account sides: data model and migration (P2)

1. THE SYSTEM SHALL hold one account per phone number, with zero, one or two
   active sides (homeowner side, worker side).
2. The worker side SHALL be anchored to one NIK: one NIK can activate the worker
   side on only one account (Final B-23, §3.16).
3. THE SYSTEM SHALL never store a raw NIK. It SHALL store a keyed hash (demo key
   in `lib/config.js`) and run the blocklist check against hashes (Final §3.16
   HMAC blocklist). The raw NIK exists only in the form field.
4. Account-owned TukangProfiles SHALL be keyed by the account's own profile id
   everywhere (feed, earnings, leaderboard). The `byId()` fallback to seed tukang
   t03 for account-owned profiles SHALL be removed, with a test.
5. WHEN existing localStorage from an earlier build is loaded, THE SYSTEM SHALL
   migrate the account to both sides active.
6. Until P4 activates the side-choice gate, migrated and fresh accounts SHALL keep
   both sides active so login and smoke stay green.

## R7. Side choice at first login (gate active from P4)

1. WHEN a user completes OTP for a phone number with no active side, THE SYSTEM
   SHALL show the side-choice screen (mockup `role.html`) with "Saya mencari
   tukang" and "Saya tukang".
2. WHEN the user chooses "Saya tukang", THE SYSTEM SHALL create the account with
   the worker side active and its TukangProfile in draft state.
3. WHILE a TukangProfile is in draft state, THE SYSTEM SHALL NOT list it in search
   or the leaderboard, until the profile fields (KTP/NIK hash, payout account,
   references, all SIMULASI per Final §3.28) are completed through the add-side
   form (R8).
4. The side-choice screen SHALL drop "pindah kapan saja" and read "Sisi lain bisa
   ditambah kapan saja dari Akun." (en: "The other side can be added any time from
   Account.").

## R8. Adding the other side, and the switch guard (P4)

1. WHEN the other side is inactive, THE Akun row SHALL read "Tambah Mode Tukang"
   or "Tambah Mode Pemilik" (en: "Add Worker Mode" / "Add Homeowner Mode").
2. Adding the other side SHALL use the same add-side form as R7.3 and SHALL create
   a new TukangProfile for this account when the worker side is added.
3. The in-app role switch in Akun SHALL stay. WHEN the user switches to a side
   that is not active, THE SYSTEM SHALL show the guard "Mode Tukang belum aktif,
   aktifkan?" (and the homeowner-side equivalent, written in both i18n files).
4. The demo panel's tukang picker SHALL remain a separate demo control for
   impersonating a seed tukang.

## R9. Last-used side and the arrival line (P4)

1. WHEN a returning user logs in, THE SYSTEM SHALL enter the last-used side. The
   last side is remembered per device (role stays a shared device key in
   `lib/store.js`).
2. The login-returning screen SHALL hide the other-side button.
3. A "session" is one app load until the tab or browser is closed, counted with a
   sessionStorage counter.
4. WHEN the user switches side, THE SYSTEM SHALL show an arrival line on both Rumah
   and Beranda for the first 3 sessions after the switch.
5. "Daftar sebagai" SHALL be added to the banned-word test.
6. The settings line "Sebelum Anda memilih, tampilan mengikuti pengaturan HP"
   SHALL be removed.
7. The PR SHALL list each changed string (R7.4, R8.1, R8.3, R9.2, R9.6), id and en.

## R10. Demo accounts (P2 data, P4 behaviour)

1. The demo number +62 812-0000-1234 SHALL have both sides active and owner side as
   its stored last-used side, so a first open enters the owner side; afterwards the
   last-used-side rule governs.
2. A fresh number SHALL have neither side and SHALL go through the side-choice
   screen once P4 activates the gate.
3. Pre-existing localStorage SHALL migrate to both sides active (R6.5).
4. Each of the three cases SHALL have a test.

## R11. Cross-side sanctions (P2 logic, P1 Final text, P3 demo controls)

1. Sanctions SHALL be computed in one place by extending `lib/strikes.js`; no
   parallel source of truth is created.
2. Its state function SHALL return, per side: `active` | `restricted` (jobs in
   progress finish, no new jobs — Final S-02) | `suspended` with an end date where
   the Final sets one (B-27: 3-day and 14-day limits) | `closed` (permanent); plus,
   per side, whether work may continue during an appeal (B-19, Final §3.3) and the
   reasons.
3. Fraud SHALL suspend both sides. Safety/permanent SHALL close the affected side,
   or both where the code says so. Service SHALL affect only the side that earned
   it, still attached to the identity (NIK for the worker side; phone/bank for the
   homeowner side; B-23, S-07).
4. Every class SHALL carry a written reason, a right of rebuttal and a SIMULASI
   appeal (Final §4.8).
5. A KTP already verified for the worker side SHALL satisfy S-07.
6. A property test SHALL show that a service event never changes the other side.
7. The demo panel SHALL hold "Simulate fraud sanction" and "Simulate service
   strike" controls (P3).

## R12. Chat sender (P2)

1. THE chat page SHALL set the sender from the current role mapped to the chat
   enum: homeowner → `"owner"`, tukang → `"tukang"`. The role value is never written
   into `from` directly. `messageItem`'s default SHALL be fixed the same way.
2. IN Worker Mode, simulated replies SHALL arrive as `from: "owner"`.
3. The demo SHALL seed or create one worker-side thread so the fix is visible.
4. A test SHALL assert `from: "tukang"` in Worker Mode for both text and photo
   messages.

## R13. Strikes (P2 logic, P4 screen)

1. Under Akun for the worker side, THE strikes screen SHALL show: the B-27/B-18
   ladder step; each counted strike with its date and its 90-day lapse date; B-28
   light strikes on their own line; the SIMULASI appeal entry with the Final §3.3
   rule that the worker can keep working during an appeal.
2. THE SESSION SHALL either build B-21 recovery (5 clean jobs erase 1) with a test,
   or state on the screen and in STATUS.md that B-21 is not yet applied. The choice
   is made in the design stage.
3. The screen SHALL use the Final's words "pelanggaran" and "Aturan Kejujuran".
4. A test SHALL cover the screen content.

## R14. Rate data (P2)

1. Every `dailyRate` and `rateMax` in `data/tukang.js` SHALL be at most Rp280.000
   (200% of the Rp140.000 seed cell median, Final D-05, AD-06).
2. The baseline violators (dailyRate t01, t02, t03, t05, t06, t08, t09, t10, t11;
   rateMax t14, t17, t20, t22, t23) SHALL be lowered, keeping each tukang's
   relative order where possible. Every changed number is listed in the PR.
3. A unit test SHALL loop over all tukang and assert the cap.
4. Each seed tukang SHALL carry `rateUpdatedAt: "2026-11-20"` (the sample date).
5. THE rate source line SHALL read "Sumber tarif: profil tukang, data contoh ·
   {date}" (en: "Rate source: worker profile, sample data · {date}"), with a test.
6. WHEN a rate is older than 30 days by the real clock, THE SYSTEM SHALL show the
   same unverified marker as materials (structure.md entity 6).
7. Mockups are not edited. Where corrected data differs from a drawn number, the PR
   lists the deviation. Tests whose pinned rate numbers change are listed in the
   R24 table.

## R15. Tokens and the six appearance states (P3)

1. Tokens SHALL live in `lib/tokens.js`, mirrored in `css/app.css`, test-enforced
   (design-audit R5).
2. THE appearance model SHALL have six states: Terang, Gelap and Kostum Halloween,
   each with Kontras tinggi on or off. Kontras tinggi has three token sets.
3. Settings SHALL show one radio group (Terang / Gelap / Kostum Halloween) and a
   separate Kontras tinggi switch over any of the three.
4. One radio-option component SHALL replace the three existing copies (brief §5b).
5. The user-selectable Violet/Navy palettes SHALL be removed from the user app.
6. Theme/appearance tests belonging to the shell SHALL be rewritten in P3.

## R16. Halloween default (P3)

1. WHEN there is no saved appearance choice, THE SYSTEM SHALL select Kostum
   Halloween (supersedes FM §8.6 "Default OFF"; `lib/theme.js` already defaults ON).
2. WHEN the user picks Terang or Gelap, Halloween SHALL turn off.
3. A test SHALL cover the default with the radio model.
4. STATUS.md SHALL note the default as deliberate and reversible.

## R17. Docked navigation and header (P3)

1. The owner nav SHALL be docked with exactly 3 tabs: Rumah / Pesanan / Chat.
   Search has no separate tab.
2. The worker nav SHALL be docked with exactly 4 tabs: Beranda / Permintaan /
   Pesanan / Chat (Final §3.5).
3. The header SHALL contain no Halloween element.
4. The chat BETA tag and its i18n key SHALL be removed.

## R18. DEMO button and demo panel (P3)

1. THE DEMO badge SHALL be a real button with a hit area of at least 48x48px,
   padded on a real box (not a pseudo-element); its visual size may stay as drawn.
2. It SHALL open one demo panel, reachable only after login, which carries SIMULASI.
3. The panel SHALL hold every demo control: the mediator actions, the
   payout-failure toggle, simulated replies, the demo tukang picker, the ledger,
   idempotency keys and audit log, and the R11.7 sanction controls.
4. No user route SHALL render a demo control; the mediator card is removed from
   user screens.
5. Panel actions SHALL call the same `lib/escrow` transitions and write the
   AuditLog. The escrow property tests SHALL stay unchanged.
6. "Rincian uang" SHALL show the money rows and the state list only, with no
   engineering fields.
7. A test SHALL assert the panel holds every demo control and no user route
   renders one.

## R19. Drawn screens (P4)

1. THE SESSION SHALL convert, with their tests: Rumah; the side-choice screen;
   login / OTP / returning; search; worker profile; posting first and last steps;
   scope; orders; order detail; chat; complete; account and its sub-pages
   (including the strikes screen); settings; leaderboard; worker home; empty states.
2. Rumah SHALL hold the power-out entry and the draft card (the draft card appears
   on Rumah only).
3. THE worker job feed SHALL move from Permintaan to Beranda (Final §3.5);
   Permintaan keeps requests/offers only. A test SHALL cover it.
4. Search SHALL carry the Final §3.5 empty-state copy (the waitlist feature itself
   is out of scope).
5. "Tawar harga" SHALL be a row in the worker-profile booking sheet that opens the
   existing offer screen; the D-01..D-06 bounds are unchanged.
6. The "Posting Paket" button SHALL keep its current i18n strings; it is not
   renamed to "Pasang" or "Posting paket pekerjaan". A test SHALL assert the id
   string.
7. One component SHALL serve both tukang-profile views; one "Penilaian Pemilik" row
   SHALL replace three views; Pesanan SHALL carry the notification row (brief §5b).
8. The leaderboard SHALL stay in Akun.
9. Owner Rumah at 390px, Terang, id, no draft card and no arrival line SHALL be at
   most 1,240px tall; heights with a draft card or arrival line are recorded
   separately.

## R20. The house menu (P4)

1. Every pin SHALL be a native button or link whose accessible name equals its
   plain-list item; tab order follows the list.
2. Pins SHALL stay focusable when shown; identical accessible names for identical
   destinations are accepted deliberately.
3. WHEN text is at 200%, or when pins would collide, THE SYSTEM SHALL hide the pins
   and keep the list, with a visible 2px focus ring.
4. Both the house and the plain list SHALL work.
5. Technique (how the house is drawn and made tappable) is decided in the design
   stage, backed by research with sources and dates (R26).

## R21. Undrawn screens, photos, posted, survey (P5)

1. The undrawn screens of brief §1 SHALL be converted under R2.5–R2.7, with their
   tests.
2. All `assets/photos/*.jpg` references SHALL be removed from `data/trades.js`,
   `pages/home.js` and `sw.js`; the files deleted; the service-worker cache version
   bumped; `PROVENANCE.md` updated; the asserting tests updated (R24).
3. The .jpg ban-list gate SHALL apply to app code and the service-worker precache
   list only; documentation, PROVENANCE.md, STATUS.md, test fixtures and MIME maps
   may keep the string.
4. The posted screen SHALL link to the summary.
5. The survey step SHALL be labelled SIMULASI.

## R22. Migration of saved state and sizes (P2–P5)

1. A retired palette value SHALL fall back silently: violet → Terang, navy → Gelap,
   contrast → Kontras tinggi ON over the mapped appearance.
2. The legacy theme/halloween keys SHALL map to the radio: halloween on → Kostum
   Halloween; theme saved with the halloween key absent → follow the theme value.
3. Migration code in `lib/store.js` MAY read the legacy palette key; the palette
   key SHALL NOT appear in the settings UI or post-migration theme state.
4. Existing accounts SHALL get both sides active. The service-worker version SHALL
   be bumped.
5. Each migration case SHALL have a test.
6. Sizes SHALL NOT grow from the P0 baseline (css/app.css 58,766 B raw; per-route
   JS raw, P11 method). Before and after go in the PR; any growth carries a stated
   reason.

## R23. Ban-list gates (added in the phase that removes the item)

THE test suite SHALL enforce: no `gradient(` or `backdrop-filter` in app CSS;
owner nav exactly 3 tabs and worker nav exactly 4, both docked; no `.jpg` in app
code or the service-worker precache list; no BETA key; no palette key in the
settings UI or post-migration theme state; no Halloween element in the header.

## R24. Tests that encode the retired design

1. Tests encoding the retired design (brief §7 list) SHALL be rewritten to assert
   the C rule that replaces them, in the same phase as the change. None is deleted.
2. Tests encoding a Final rule or a money invariant SHALL NOT change.
3. The PR SHALL contain a table: old assertion → new assertion → the FM section or
   owner decision that requires it.

## R25. Checks (P6)

1. All unit tests SHALL pass and the passing count SHALL go up from 161; smoke
   SHALL stay at 296/296 or grow. The PR states before and after.
2. The browser check SHALL be run, or marked NOT RUN (R1.3).
3. `tests/c-check.mjs` SHALL be ported from `mockup/directions/c-full/check.mjs`,
   with the console-error "404" filter removed and the per-class contrast
   thresholds of R3.7. It SHALL run over the R2.2 route list, both roles, id and
   en, all six appearance states, 360/390/412px, plus a 200% text pass. Its summary
   table goes in the PR, or it is marked NOT RUN.
4. Every route SHALL have zero console errors.
5. Every route SHALL pass in id and en; en shows no Indonesian UI text (Gate 7 and
   the P9 smoke checks stay green).

## R26. Pull request content (P0 draft, finalised in P6)

The PR description SHALL contain: research notes with sources and dates (brief §6:
technique only, with what the research changed); the harsh review (each item names
its fixing commit or is listed as unfixed); "Decisions I had to make"; the R24
test-rewrite table; every changed rate number; every changed UI string; the
sanction classification table marked "proposed, pending owner ratification"; the
screen-by-screen consistency sweep (nav behaviour, radius, type scale, button
shapes, DEMO marker count); the anti-slop statement naming the three elements only
MyTukang has (house-as-menu, mini-house glyph on job surfaces, resident characters
whose house is haunted at Halloween) with each shown working; the token
deepenings (R3.2); the animation substitution (R3.8); the token-and-shell flags
(R2.6); stopped screens (R2.7); size before/after (R22.6); and screenshots of every
route (390px, Terang and Halloween, id, both roles where role-specific) committed
to `docs/shots-c-app/`, side by side with the matching mockup shot, including
undrawn and stopped screens. The PR SHALL NOT be merged by the session.

## R27. STATUS.md (P6, notes in earlier phases)

STATUS.md SHALL record: the G-19 sub-jobs gap still honestly open; the R16
Halloween note; the animation substitution; the B-21 status (R13.2); stopped
screens; checks run and not run; and the brief §5c out-of-scope list under Next.

## R28. Working rules

1. Prose, code comments, commit messages, the PR and docs are in English. UI
   strings are written in both id and en i18n files.
2. IF context runs short, THEN THE SESSION SHALL stop after the last green phase
   and finalise the PR with the remaining phases listed. A phase that cannot be
   finished green is not started.
3. IF an item meets a genuine contradiction with the Final that brief §6 does not
   resolve, THEN that item stops, is recorded in the PR, and the rest continues.

---

## Appendix A — The seed brief (verbatim)

# Brief — Direction C Implementation Session (MyTukang), Revision 3

Prepared 21 Nov 2026. Revision 2 was re-audited the same day (verdict NOT READY: 2 BLOCKERs, 9 MAJORs); this revision applies those findings. The one clause marked OWNER DECISION (section 1, posting steps) was settled by the project owner on 21 Nov 2026: tokens and shell only, flagged in the PR. For one Kiro Spec session named "direction-c-implementation" (requirements → design → tasks). Model: Claude Opus 5.5, Autonomous OFF. Branch: feat/direction-c-implementation. Deliverable: one pull request, NOT merged by the agent. The Spec session stops for owner approval after the requirements stage and again after the design stage.

## 0. Baseline (verified 21 Nov 2026, main at 2d0112c)

- Unit tests: 162 total, 161 pass, 1 fails (Gate 2). Smoke: 296/296, exit 0.
- Gate 2's failure: the assertion at tests/gates.test.mjs:98 scans CODE (which includes mockup/) for class="btn…" style= and 11 c-full mockup files match. The file already defines APP_CODE (line 20) excluding mockup/. The fix is to use APP_CODE in that loop; when the app adopts C, the .btn token assertions are re-pointed at the C button token (--brand / --on-brand). Do not edit the mockups to satisfy the gate.
- Browser check: in the Kiro sandbox it currently fails to launch (no Playwright Chromium build installed; the repo has no package.json). Before Phase 0, install the Playwright Chromium build. If the network is blocked, say so in the PR and mark the browser check NOT RUN. The same honesty rule applies to tests/c-check.mjs (section 9). Never report any check green without running it.
- Sizes at baseline (raw bytes): css/app.css = 58,766 B. Per-route JS is measured by the P11 method and recorded in Phase 0.
- Phase 0 records this baseline in a commit (docs/baseline.md), then a draft PR is opened. Every later phase ends green and committed on the same branch.

## 1. Outcome

Apply the refined Direction C design ("Rumah") to the whole live app, implement the six owner decisions of 21 Nov 2026 (section 4), the defect fixes (section 5), and the also-in-scope items (section 5b). Items in section 5c are explicitly out of scope. The design sources are mockup/directions/c-full/ and docs/direction-c-feature-map.md (placement map section 4, tokens and contrast section 8, writing check section 11). Route merges from feature map section 4.2 are part of the design: the booking flow lives inside the scope screen, and escrow detail lives inside the order detail screen. The app route list for all checks in section 9 is the route table in lib/router.js plus the account sub-pages under #/account/; parameterised routes are exercised with seed ids.

Mockup coverage is PARTIAL, and this brief governs the gap. Drawn screens must match their mockup. Undrawn screens and states are: posting steps 2–18, chat list, Permintaan, earnings, posted, redirect, power-out, strikes screen, demo panel, add-side flow, Akun sub-pages, booking sheet, offer screen, Rincian uang, worker Pesanan, review page, logout sheet, Gelap appearance, high-contrast mode, the 200% fallback, OTP error and lock states, search holiday/empty states, order decision states, complete states.

OWNER DECISION — posting steps 2–18 (feature map section 4.2 says they "must be drawn before implementation"; this brief overrides that on the owner's decision): those steps receive the C tokens and the app shell only — no new components, no individual design. Each is flagged in the PR as token-and-shell only. All other undrawn screens follow the same rule: apply the existing C components only, invent no new component, and list each in "Decisions I had to make" with a screenshot.

A screen that cannot be converted under these rules is STOPPED: it keeps its current pre-C implementation untouched (never half-converted), and is listed in the PR and in STATUS.md as not converted, with the reason.

## 2. Locked vs open (who decides what)

Precedence when sources conflict: the Final > accessibility floors > the drawn mockups > the feature map prose. Where a mockup colour fails an accessibility floor, deepen the token minimally until it passes and record old → new in the PR. Flag every other contradiction in the PR; never resolve one silently against the Final.

LOCKED — do not change, do not "improve":
- Every business rule and number in docs/keputusan-final-mytukang-v1.1-en.md, except the ratified addition in sections 4.1–4.2 of this brief, added in the format section 4.2 prescribes and nowhere else.
- The six owner decisions in section 4, verbatim, including where they override mockup copy (section 4.1).
- Renovasi is reached from Posting Paket only, never from a part of the house.
- The composition of the drawn C mockups: house menu with labelled 48px pins plus the plain 2x3 trade list under it, cream/terracotta system, docked navigation (owner 3 tabs: Rumah/Pesanan/Chat; worker 4 tabs per Final section 3.5), pill buttons, the resident characters (ginger house cat daily; the same house haunted at Halloween), the mini-house glyph on job surfaces. Radius per feature map section 8.5: 999 (pills) / 24 (surfaces) / 12 (inside a surface) / 50% (people and round icons).
- Contrast floors, per text class, in every appearance state (section 4.4 lists the six states): body text at least 7:1; meta text at least 7:1; link, tag and avatar-initial text at least 4.5:1; button labels at least 4.5:1; control edges at least 3:1. No text under 12px or under weight 500. Every touch target at least 48x48px. No horizontal overflow at 360/390/412px. Layout intact at 200% text (see the house rule in section 8).
- The two animations, locked: (1) house pin press feedback; (2) the ghost peeking from the attic of the drawn house, Halloween only, one slow cycle with a long pause. Both are created new in the app (the mockups contain no animation code) and both are disabled under prefers-reduced-motion. No resident appears anywhere the house is not drawn. This pair replaces the ghost-peek/bat pair named in feature map section 5.2, because both residents live on the drawn house; record the substitution in the PR and STATUS.md.
- The 14-pair surface glossary, the section 4.8 banned words (plus "daftar sebagai" in Indonesian, see section 4.1), SIMULASI/DEMO labelling, and the Halloween placement rules that survive section 3's design.md rewrite (never on buttons, prices, warnings, text, faces; never touching the top edge). Where an exact string differs between design.md and a drawn mockup, the mockup string wins.

OPEN — you decide, and you state your reasons in the PR:
- Implementation technique (how the house is drawn and made tappable, how the docked bars and panels are structured in the existing vanilla HTML/CSS/JS).
- Code organisation, as long as the test suite keeps passing and no framework or build step is introduced.

Any visual element NOT covered by the mockups and not reachable by reusing an existing C component: stop that screen per section 1, do not invent the element.

## 3. Phase plan (each phase ends green and committed)

Test rewrites happen in the SAME phase as the screen or rule they cover — never earlier. Every section 4, 5 and 5b item is assigned to a phase below.

- P0 Baseline: record section 0 in docs/baseline.md (including the per-route JS sizes), fix Gate 2's scope to APP_CODE, open the draft PR.
- P1 Documents, no app code: the Final addition (sections 4.1–4.2), the steering edits below, README.md, STATUS.md notes. design.md is rewritten here for principles and rules; its token TABLE is written in P3, when the tokens exist.
- P2 Logic and data, no new design (screens keep their current look; behaviour may change): account-sides data model and migration (section 4.1 — the side-choice GATE activates only in P4; until then migrated and fresh accounts keep both sides active so login and smoke stay green), sanctions model (section 4.2), chat sender (section 5.2), strikes logic (section 5.3), rate data (section 5.5).
- P3 Shell: tokens (lib/tokens.js mirrored in css/app.css), the six appearance states, docked navigation, header, the DEMO button and demo panel (section 4.3), the settings radio (section 4.4), the design.md token table, and the theme/appearance tests that belong to this shell.
- P4 Drawn screens, with their tests: Rumah (including the worker feed move, section 5.1, and the power-out entry), side-choice screen (activates the section 4.1 gate), login/OTP/returning, search (including the Final section 3.5 empty-state copy), worker profile (including "Tawar harga", section 4.3), posting first and last steps, scope, orders, order detail, chat, complete, account and its sub-pages (including the strikes screen, section 5.3), settings, leaderboard, worker home, empty states.
- P5 Undrawn screens under the section 1 rule, with their tests; photo removal (section 5.6) lands here, with the service-worker bump.
- P6 Checks (section 9), screenshots, PR finalised.

If context runs short, stop after the last green phase and finalise the PR with the remaining phases listed. Do not start a phase you cannot finish.

### Steering edits (Phase 1, with the Final edits)

Rewrite .kiro/steering/design.md. KEEP, rewritten for C: the bilingual rule, the DEMO/SIMULASI rules with their exact strings (mockup strings win on any difference), nav labels and aria-labels, the Halloween placement rules listed in section 2, the accessibility numbers (section 2), and the verification loop. DELETE: Midnight Violet, the user palettes, the floating nav, the 24-screen list, the character placement table (including "at most 2 characters per screen region" — the drawn house has 6 residents), the 8 animations. Token source of truth is code: lib/tokens.js, mirrored in css/app.css, test-enforced (design-audit R5); design.md lists the same values but is not itself test-enforced. Kontras tinggi has THREE token sets, one per appearance. Gelap and Kontras tinggi tokens are new: measure every pair with lib/contrast.js and record the measurements in design.md and the PR.
Also amend .kiro/steering/structure.md: entity 1 ("two roles" → "one or two sides"), entity 2 (add rateUpdatedAt and the NIK anchor), lines 10–11 (chat BETA; bottom-nav; demo badge), and entity Strike (add the section 4.2 side scope). Also amend README.md lines 16–21 (roles, palettes, Midnight Violet, the Cari tab reference) and line 32. Also amend .kiro/steering/testing.md where it prescribes "both modes (light + dark)" to the six appearance states of section 4.4.

## 4. The six owner decisions (21 Nov 2026, final)

### 4.1 Account model (b), with its conditions

One account per phone number. The worker side, when added, is anchored to one NIK (Final B-23, section 3.16): one NIK can activate the worker side on only one account. In the demo the NIK is never stored raw: store a keyed hash (demo key in lib/config.js) and run the blocklist check against hashes, per Final section 3.16's HMAC blocklist; the raw NIK exists only in the form field.
At FIRST login, after OTP, the user chooses their side on the side-choice screen (mockup role.html): "Saya mencari tukang" or "Saya tukang" (Indonesian UI strings). Choosing "Saya tukang" at first login creates the account with the worker side active and its TukangProfile in draft state — not listed in search or the leaderboard until the profile fields (KTP/NIK hash, payout account, references, all SIMULASI per Final section 3.28) are completed through the same add-side form used later. Account-owned profiles are keyed by the account's own profile id everywhere (feed, earnings, leaderboard); remove the byId() fallback to the seed tukang t03 for account-owned profiles, with a test. Adding the other side later happens from Akun, through that same form, creating a new TukangProfile for this account. The demo panel's tukang picker remains a separate demo control for impersonating a seed tukang.
Later logins enter the last-used side; the in-app role switch in Akun stays, with a guard when the other side is not yet active ("Mode Tukang belum aktif, aktifkan?" — Indonesian UI string). The last side is remembered per device (role stays a shared device key in lib/store.js). "Session" in this brief means one app load until the tab or browser is closed (a sessionStorage counter). After any switch, an arrival line shows on both Rumah and Beranda for the first 3 sessions after the switch. "Daftar sebagai" is a banned phrase in Indonesian; add it to the banned-word test.
Decision 4.1 overrides mockup copy, with the replacement strings fixed here: when the other side is inactive, the Akun row reads "Tambah Mode Tukang" or "Tambah Mode Pemilik" (Indonesian UI strings; en: "Add Worker Mode" / "Add Homeowner Mode"); login-returning hides the other-side button; role.html drops "pindah kapan saja" and reads instead "Sisi lain bisa ditambah kapan saja dari Akun." (Indonesian UI string; en: "The other side can be added any time from Account."). The settings.html line "Sebelum Anda memilih, tampilan mengikuti pengaturan HP" is removed (section 4.4 governs the default). List each changed string, id and en, in the PR.
Demo accounts: the drawn demo number is +62 812-0000-1234. Its stored demo state has both sides active and its last-used side is the owner side, so a first open enters on the owner side; after that, the last-used-side rule governs like any account. A fresh number has neither side and goes through the side-choice screen once P4 activates the gate. Existing localStorage from earlier builds migrates to both sides active. Write a test for each case.

Add this model and section 4.2 to the Final as "section 3.29 Account sides and cross-side sanctions (ratified 21 Nov 2026)" plus an "Amendment of 21 Nov 2026" clause in the Status line. Change nothing else in the Final; the diff must touch only the new section and the Status line.

### 4.2 Cross-side sanctions, tiered and classified

Sanctions are computed in ONE place: extend lib/strikes.js (which already gates matching) — do not create a parallel source of truth. Its state function returns, per side: active | restricted (jobs in progress finish, no new jobs — Final S-02) | suspended with an end date where the Final sets one (B-27: 3-day and 14-day limits) | closed (permanent). It also returns, per side, whether work may continue during an appeal (B-19, Final section 3.3) and the reasons. Add "Simulate fraud sanction" and "Simulate service strike" controls to the demo panel (section 4.3). Property-test that a service event never changes the other side.
Inside the section 3.29 Final addition, classify every sanction code in Final sections 1.2 and 1.15 into one of THREE classes — fraud, service, or safety/permanent closure — in a table. The table is labelled, in the Final addition itself and in the PR, "proposed by the implementation session, pending owner ratification" — it is not ratified until the owner ratifies it. Section 3.29 states its own relation to sections 1.2 and 1.15: it interprets them; on any conflict, section 1 governs (Final Rules of use). Fraud: suspends both sides. Safety/permanent: closes the affected side, or both where the code says so. Service: only the side that earned it, still attached to the identity — NIK for the worker side, phone/bank for the homeowner side (B-23, S-07). EVERY class carries a written reason, a right of rebuttal and a SIMULASI appeal (Final section 4.8 requires reason + rebuttal for any deactivation, not only fraud). A KTP already verified for the worker side satisfies S-07. Any code you cannot classify goes to the PR, unimplemented — never guess a classification.

### 4.3 The audit section 5.3 package, all ratified

Remove from the user app: the mediator card; the user-selectable Violet/Navy palettes; the BETA tag on chat. Appearance becomes one radio group — Terang / Gelap / Kostum Halloween — with Kontras tinggi as a separate switch over any of the three (section 4.4 governs the default).
Demote into ONE demo panel: the mediator actions, the payout-failure toggle, simulated replies, the demo tukang picker, and the ledger, idempotency keys and audit log. The panel opens from the DEMO badge, which becomes a real button with a hit area of at least 48x48 (padded on a real box, not a pseudo-element; the visual size may stay as drawn). The panel itself carries SIMULASI and is reachable only after login. "Rincian uang" shows the money rows and the state list only — no engineering fields. Demo panel actions call the same lib/escrow transitions and write the AuditLog; the escrow property tests stay unchanged.
"Tawar harga" becomes a row in the worker-profile booking sheet that opens the existing offer screen; the D-01..D-06 bounds are unchanged. Animations: only the two locked in section 2. The leaderboard stays in Akun.

### 4.4 Halloween default, resolved with the settings model

Feature map section 8.6 "Default OFF" is superseded by this decision. The appearance model has SIX states: Terang, Gelap and Kostum Halloween, each with Kontras tinggi on or off; Kontras tinggi has three token sets (section 3). A first run with no saved choice selects Kostum Halloween. Picking Terang or Gelap turns Halloween off. Halloween is already default ON in lib/theme.js: keep it ON and add the test. Note the choice in STATUS.md as deliberate and reversible.

### 4.5 Wording: "Posting Paket" stays

The button keeps its current i18n strings (Indonesian: "Posting Paket"). Do not rename to "Pasang", and do not adopt the mockup's "Posting paket pekerjaan". A test asserts the id string.

### 4.6 No pre-implementation user test

The 5-person house-menu test is postponed to the built app. Do not block on it; the plain list under the house is the standing safety net.

## 5. Live-app defects to fix (from the PR #32 audit)

1. Worker feed (Phase 4). Worker Mode job feed moves from Permintaan to Beranda (Final section 3.5). Permintaan keeps requests/offers only, per the Final.
2. Chat sender (Phase 2). pages/chat.js hardcodes from: "owner". The sender comes from the current role, mapped to the chat enum: homeowner → "owner", tukang → "tukang" (getRole() returns "homeowner" — map it; do not write the role value into from directly, and fix messageItem's default the same way). In Worker Mode, simulated replies arrive as from: "owner" (the homeowner counterpart). Seed or create one worker-side thread in the demo so the fix is visible. The test asserts from: "tukang" in Worker Mode for both text and photo messages.
3. Strikes screen (Phase 4). Under Akun for the worker side, it shows: the B-27/B-18 ladder step; each counted strike with its date and its 90-day lapse date; B-28 light strikes on their own line; the appeal entry (SIMULASI) with the Final section 3.3 rule that the worker can keep working during an appeal. Either build B-21 recovery (5 clean jobs erase 1) with a test, or state on the screen and in STATUS.md that B-21 is not yet applied. Use the Final's words: "pelanggaran", "Aturan Kejujuran" (Indonesian UI strings).
4. Demo controls leave user screens — see section 4.3 (Phase 3).
5. Rate data (Phase 2). The median is DECIDED by the Final, not chosen here: the seed cell median Rp140.000 applies until a cell is filled (Final D-05, AD-06); the demo has zero transactions, so Rp140.000 governs. Scope: ALL tukang in data/tukang.js. Every dailyRate and rateMax must be at most Rp280.000 (200%). The violators at baseline are t01 450k, t02 350k, t03 300k, t05 320k, t06 300k, t08 340k, t09 330k, t10 310k, t11 290k (dailyRate) and the rateMax values of t14, t17, t20, t22, t23. Lower each to at most Rp280.000, keeping each tukang's relative order where possible; list every changed number in the PR. Add a unit test that loops over all tukang. The mockups are NOT edited: where corrected app data differs from a number drawn in a mockup, the app deviates from the mockup and the PR lists the deviation (the Final outranks the mockup, section 2). Tests whose pinned rate numbers change are listed in the section 7 table. Add rateUpdatedAt to data/tukang.js: it is the SAMPLE date of the rate; use 2026-11-20 for all seed rates so the demo window stays inside the 30-day freshness period. The source line reads "Sumber tarif: profil tukang, data contoh · {date}" (Indonesian UI string; en: "Rate source: worker profile, sample data · {date}"). Rates older than 30 days (real clock) show the same unverified marker as materials (structure.md entity 6).
6. Photos removed, not merely unused (Phase 5). Remove all assets/photos/*.jpg references from data/trades.js, pages/home.js and sw.js; delete the files; bump the service-worker cache version; update PROVENANCE.md; update the tests that assert them (section 7). The ban-list gate for .jpg applies to app code and the service-worker precache list only — documentation, PROVENANCE.md, STATUS.md, test fixtures and MIME maps may keep the string.

## 5b. Also in scope (feature map section 5.3)

The draft card on Rumah only (Phase 4). The posted screen links to the summary (Phase 5). One component for both tukang-profile views (Phase 4). One "Penilaian Pemilik" row instead of three views (Phase 4). One radio-option component, the three copies become one (Phase 3). The notification row on Pesanan (Phase 4). The survey step labelled SIMULASI (Phase 5).

## 5c. Explicitly out of scope (record in STATUS.md Next)

The posting-wizard step audit (the steps themselves are converted token-and-shell per section 1; auditing their flow logic is out). The leaderboard emptiness question. The waitlist feature itself (its Final section 3.5 empty-state copy is in scope in Phase 4; the feature is not). Every other item in the feature map section 5.2 table of missing features (Pesan lagi, "tukang kembali tanggal X" as a feature, auto-match, GPS check-in, kenek receipt, Dana Darurat claims, account recovery, voice note) — except items the drawn mockups already show, which are in scope as drawn. The seventh trade (electricity and plumbing as house parts). A house metaphor for the worker side.

## 6. Independent research (scoped)

The design is decided; do not re-litigate it. Where the mockups are silent on TECHNIQUE (e.g. accessible tappable regions for the house, the 200%-text collapse), research the best current practice, cite sources with dates in the PR, and state what the research changed. Flag every contradiction you find between the mockups, the feature map, the steering files and the Final — in the PR, never silently resolved against the Final.

## 7. Tests that encode the retired design (rewritten in the phase that changes the screen)

Tests that encode the retired design are REWRITTEN to assert the C rule that replaces them, in the same phase as the change they cover. The retired set includes: the Violet/Navy palettes, the palette × mode theme matrix, the 4-tab owner nav, the floating frosted nav, the 17/22px type scale, hero photos, chat BETA, the amber DEMO badge colour (Gate 11), photo aspect ratios (Gate RC-3), the "2 characters per region" Halloween rule (R6), the smoke service-worker version pin, the smoke Permintaan-feed checks, the smoke chat-BETA check, and the photo/sw assertions. Delete none. For each test changed, the PR lists: old assertion → new assertion → the feature map section or owner decision that requires it. Tests that encode a Final rule or a money invariant must not change. This follows .kiro/steering/testing.md: these tests contradict the design, not the Final.

## 8. Migration and the house (standing rules for P2–P5)

- Saved state: a retired palette value falls back silently — violet → Terang, navy → Gelap, contrast → the Kontras tinggi switch ON over the mapped appearance. The theme/halloween keys map to the radio: halloween on → Kostum Halloween; theme saved with the halloween key absent → follow the theme value. Migration code in lib/store.js may READ the legacy palette key; the ban-list gate forbids the palette key in the settings UI and in post-migration theme state, not in the migration reader. Existing accounts get both sides active. Bump the service-worker version. Test each case, including the appearance migration.
- Sizes: the criterion is NO GROWTH from the measured baseline (section 0; css/app.css 58,766 B raw; per-route JS as recorded in P0, raw bytes, P11 method). Report before and after in the PR; any growth needs a stated reason.
- The house: every pin is a native button or link whose accessible name equals its plain-list item; tab order follows the list. Pins stay focusable when shown (they are the primary control; identical accessible names for identical destinations are accepted deliberately). At 200% text, or when pins would collide, the pins hide and the list remains, with a visible 2px focus ring.

## 9. Acceptance criteria (all must hold on the PR branch)

- End state: every unit test passes and the PASSING count goes UP from the section 0 baseline; smoke stays 296/296 or grows; the PR states before and after numbers. Browser check: run it, or mark it NOT RUN per section 0 — never claim it green unrun.
- tests/c-check.mjs (ported from mockup/directions/c-full/check.mjs, with the console-error "404" filter removed and per-class contrast thresholds from section 2) runs against the section 1 route list, in both roles, in id and en, in all six appearance states, at 360, 390 and 412px, plus a 200% text pass. Its summary table is pasted into the PR. Zero console errors on every route. If it cannot run in the sandbox, mark it NOT RUN per section 0.
- Language: every route passes in id and en; en shows no Indonesian UI text (Gate 7 and the P9 smoke checks stay green).
- New tests exist for: side choice at first login; the add-side flow with its guard; the three demo-account cases (section 4.1); tiered sanctions incl. the property test (section 4.2); worker feed on Beranda; chat sender per role (text and photo); Halloween default with the radio model (section 4.4); the appearance migration (section 8); the demo panel holding every demo control and no user route rendering one; the rate-cap loop over all tukang; rateUpdatedAt rendering; the strikes screen content (section 5.3); the "Posting Paket" string (section 4.5); each migration case (section 8).
- Automated ban-list gates: no gradient( or backdrop-filter in app CSS; owner nav exactly 3 tabs and worker nav exactly 4, both docked; no .jpg in app code or the service-worker precache list; no BETA key; no palette key in the settings UI or post-migration theme state; no Halloween element in the header.
- Owner Rumah at 390px, Terang, id, no draft card: at most 1,240px tall (measured with the arrival line absent; if a draft card or arrival line is present the height is recorded separately). The house and the plain list both work. Search has no separate tab (owner nav is 3 tabs) and the power-out entry lives on Rumah.
- Anti-slop: the PR names the three elements only MyTukang has (house-as-menu, mini-house glyph on job surfaces, resident characters whose house is haunted at Halloween) and shows each working. No default gradients, no glass/frosted pills, no decoration without a job, no template card grids replacing the C composition, no stock imagery, no invented or stale data (every rate and material price carries its date and source; scope money rows are exempt — they carry the state list instead).
- Harsh review: the PR contains a "Harsh review" section. Each item names the commit that fixed it, or is listed as unfixed. "Fixed" without a commit is not allowed.
- Screenshots: every route (390px, Terang and Halloween, id, both roles where the route is role-specific) committed to docs/shots-c-app/, shown side by side with the matching mockup shot in the PR; undrawn and stopped screens per section 1 included.
- The PR description contains: research notes with sources and dates, the harsh review, "Decisions I had to make", the test-rewrite table (section 7), every changed rate number (section 5.5), every changed UI string (section 4.1), the sanction classification table marked "proposed, pending owner ratification" (section 4.2), and the screen-by-screen consistency sweep (nav behaviour, radius, type scale, button shapes, DEMO marker count).
- STATUS.md updated, including the G-19 sub-jobs gap still honestly open, the section 4.4 Halloween note, the animation substitution (section 2), and the section 5c out-of-scope list under Next.
- Do NOT merge the PR. Verification and the owner's visual approval happen outside this session.

## 10. Working rules

- Prose, code comments, commit messages, the PR and docs are in English. UI strings are written in both the id and en i18n files. Indonesian UI strings quoted in docs are marked "(Indonesian UI string)".
- One Spec, one branch, one PR, executed in the section 3 phases. Do not start a phase you cannot finish green.
- If you hit a genuine contradiction with the Final that section 6 does not let you resolve, stop that item, record it in the PR, and continue with the rest. Never silently override the Final.
