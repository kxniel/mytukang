# Direction C Implementation: Tasks

Design approved 21 Nov 2026 with answers Q1–Q5 (all defaults; Q3 = always hide).
Phases run in order. Each phase ends with `node --test` all green, `node tests/smoke.mjs`
exit 0, and a commit on `feat/direction-c-implementation`. A phase that cannot be
finished green is not started; the PR is then finalised with the remaining phases listed.

## P0 Baseline
- [x] 0.1 Install the Playwright Chromium build (or record NOT RUN with the reason).
- [x] 0.2 Add `tests/route-sizes.mjs` (P11 method) and measure per-route JS.
- [x] 0.3 Write `docs/baseline.md` (unit, smoke, CSS bytes, per-route JS, browser check).
- [x] 0.4 Gate 2: scan `APP_CODE` instead of `CODE` (R1.2).
- [x] 0.5 Commit, push, open the draft PR.

## P1 Documents (no app code)
- [x] 1.1 Final: §3.29 (account sides, cross-side sanctions, Q2 interpretation, proposed classification table) + Status-line amendment; diff limited to those two places.
- [x] 1.2 Rewrite `.kiro/steering/design.md` for C (principles and rules; token table deferred to P3).
- [x] 1.3 Amend `structure.md` (entities 1, 2, Strike; lines 10–11), `testing.md` (six states), `README.md` (lines 16–21, 32).
- [x] 1.4 Banned-word test gains "daftar sebagai" (R9.5).
- [x] 1.5 STATUS.md notes (Halloween default, animation substitution, median deviation Q1, G-19 open).

## P2 Logic and data (current look)
- [x] 2.1 Rates ≤ Rp280.000 per design §13, `rateUpdatedAt`, rate-cap loop test; update pinned tests (smoke:194, pricing kenek).
- [x] 2.2 Account sides model + migration + demo number + gate flag (off); own-profile lookup without t03 fallback; draft exclusion.
- [x] 2.3 `lib/identity.js` NIK HMAC, index, blocklist; raw-NIK-never-stored test.
- [x] 2.4 `lib/strikes.js` `sanctionsOf` (classes, ladders, B-28, B-21/S-05, appeal, S-07) + property test.
- [x] 2.5 Chat sender per role, reply from counterpart, worker-side demo thread; tests.

## Session stop (21 Nov 2026)
The first session stopped after P2 (brief §3); the continuation resumed at P3 and stopped after P3, the last green phase, because P4 (every drawn screen with its tests) could not be finished green in the remaining session context. P4–P6 remain open.
The third session completed P4 group 4.1 (committed and green, 512e15e) and stopped before group 4.2. Groups 4.2–4.5, P5 and P6 remain open.
The fourth session completed groups 4.2 (9b3e381) and 4.3 (4111637), each committed and green, and stopped before group 4.4. Groups 4.4–4.5, P5 and P6 remain open.
The fifth session completed groups 4.4 and 4.5, P5 and P6 (each part committed green, 2f6a4c6 … 5ab9e0b). PR #34 is finalised and not merged; its draft flag could not be cleared from the sandbox (GitHub offers that through GraphQL only), so the owner presses "Ready for review".

## P3 Shell
- [x] 3.1 Tokens: six appearance sets in `lib/tokens.js` mirrored in `css/app.css`; alias block; R5 rewrite.
- [x] 3.2 Appearance model + migration + pre-paint; Halloween default test.
- [x] 3.3 Header + DEMO button; docked nav (3/4 tabs), nav on tab roots only.
- [x] 3.4 Demo panel; move every demo control off user routes; tests.
- [x] 3.5 Settings radio + one radio-option component; remove BETA; ban-list gates; sw bump.
- [x] 3.6 design.md token table with measurements.

## P4 Drawn screens
- [x] 4.1 House component, Rumah, power-out entry, draft card, arrival line. (Also: matching and booking read the §3.29 standing via `workerStanding`.)
- [x] 4.2 Side choice gate on, login/OTP/returning.
- [x] 4.3 Worker home feed (from Permintaan), Permintaan direct bookings only.
- [x] 4.4 Search, worker profile (+ booking sheet, Tawar harga), scope, order detail, orders, chat, complete. (Also: pushed-screen back + title header; mini-house glyph; shared C component CSS; tests/shots.mjs.)
- [x] 4.5 Account index, sub-pages, guard + add-side form, strikes screen, Penilaian Pemilik, settings, leaderboard, empty states.

## P5 Undrawn screens
- [x] 5.1 Convert or STOP each undrawn screen (design §10.8).
- [x] 5.2 Photo removal, sw bump, PROVENANCE.md, Gate 8/RC-3 rewrite.
- [x] 5.3 Posted → summary link; survey SIMULASI; remove alias block.

## P6 Checks and PR
- [x] 6.1 `tests/c-check.mjs`, browser check, route sizes, CSS bytes.
- [x] 6.2 Screenshots to `docs/shots-c-app/`.
- [x] 6.3 STATUS.md final; PR description finalised; not merged.
