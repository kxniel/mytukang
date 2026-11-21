# Completion, Handover and Double-Blind Review (P8): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5).** The Final wins. Repair R2 (`.kiro/specs/repo-repair-r2/`) superseded here: disputes open only from a SUBMITTED stage (no IN_PROGRESS -> DISPUTED) and freeze only that stage; the 10% retention is carved out at every stage release (PAID -> RETENSI_DITAHAN) and released per person at the warranty end; the warranty is the longer of the class and the category warranty (C-10); the release is per person (F-03); there is no `balance` row.

## Overview
Pure logic in two new modules, storage wrappers in `lib/order.js`, two new
screens. Nothing in `lib/escrow/states.js` changes: every move uses the
existing edges (IN_PROGRESS -> SUBMITTED, SUBMITTED -> RELEASED -> PAID,
IN_PROGRESS / SUBMITTED -> DISPUTED). The ledger gets two new kinds.

```
lib/completion.js   checklist, before/after photos, submit, confirm, auto-release,
                    retention, dispute, handover record, leaderboard inputs (pure)
lib/review.js       review window, submit (both kinds), reveal, visibility,
                    Penilaian Pemilik facts, moderation, collusion cap, ratings (pure)
lib/notify.js       in-app notifications (localStorage, demo)
data/checklists.js  result checklist item ids per trade + common items
pages/complete.js   #/complete/<id>  (design.md screen 17)
pages/review.js     #/review/<id>    (design.md screen 18)
```

## Config (`lib/config.js`, `ORDER`)
- `inspectionHours: { light: 24, medium: 48, heavy: 72 }` (Keputusan Final
  C-01): one timer per work class, `inspectionHoursOf(o)` reads `deal.cls`. `retentionPct: 10`. `reviewHours: 48`.
- `review: { textMax: 500, ownerTextMax: 140, noteMax: 500 }`.
- `collusion: { maxJobs: 3, windowDays: 90 }`. `leaderboardDays: 90`.

## Data on the order (all optional, added by P8)
```
deal.labour            team wage frozen at booking (labour part of the price)
deal.meals             meals answer of the job ("owner" | "self" | "unknown" | null)
ownerId                homeowner id (session phone; "owner" in pure tests)
scope.completion.checklist   [item id]  (new orders; older: derived from the skill)
work.before   [{ id, src, at, gps }]                               (A1)
completion = { submittedAt, autoReleaseAt, after: [{ beforeId, src, at, gps, sameAngle }],
               checks: [id], note, ownerChecks: [id] | null,
               handover: { orderId, tukang: { name, at }, owner: { name, at } | null,
                           system: { at } | null, checklist: [id], pairs },
               doneAt, by: "owner" | "system", onTime }
retention  = { pct, base, amount, until, status: "held" | "released", releasedAt }
dispute    = { by, reason, photos: [{ src, at, gps }], at, from, status: "open" }
reviews    = { opensAt, closesAt, state: "hidden" | "revealed", revealedAt,
               tukang: { stars, text, flags, at } | null,          // by the homeowner
               owner:  { facts, answers, text, flags, at } | null } // Penilaian Pemilik
```

## Escrow ledger
- New kinds: `balance` (+1, "balance not yet in escrow, recorded as funded at
  release", key `<id>:balance`) and `retention_release` (-1, key
  `<id>:retention`). The payout row is `release` (key `<id>:release`), amount
  = held - retention. After PAID, `held` equals the retention until it is
  released; then 0. Every row has its own idempotency key, so a replayed
  confirmation or sweep moves nothing.

## Completion flow (pure, `{ ok, order, error }`, refused calls return the same order)
- `startWork(o, { now, before })` HELD -> IN_PROGRESS; `before` 1..6 photos.
- `submitCompletion(o, { now, after, checks, note, gps })` (B3-B4).
- `confirmCompletion(o, { now, checks })` (C2-C4): refused after the deadline
  ("late": the sweep releases it).
- `autoRelease(o, now)` (D1): only SUBMITTED, only when `now >=
  autoReleaseAt`; the moves are logged at `autoReleaseAt` by `system`.
- `release(o, { at, by })` shared by both: balance row, release row,
  SUBMITTED -> RELEASED -> PAID, retention record, handover signature, lock
  off, review window opened.
- `raiseDispute(o, { by, reason, photos, now })` (E1-E2): IN_PROGRESS or
  SUBMITTED before the deadline; DISPUTED; no money row.
- `releaseRetention(o, now)`: PAID, held, `now >= until`, no claim.
- `teamWageOf(o)` = min(deal.labour scaled by price / base, deal.price);
  orders without `deal.labour` use dayWage x days. `retentionOf(o)` =
  round(teamWage x 10 / 100).
- `sweep` (lib/order.js) adds: auto-release, retention release, review reveal.

## Reviews (pure)
- `canReview(o)` = escrow PAID and `completion.doneAt` set.
- `reviewTukang(o, { stars, text, now })`, `reviewOwner(o, { answers, text, now, meals })`:
  refused unless `canReview`, window open (`now < closesAt`), state hidden and
  that side not yet submitted. Penilaian Pemilik is built field by field
  (`facts`, `answers`, `text`, `flags`, `at`): a passed `stars` is never stored.
- `reveal(reviews, now)`: hidden -> revealed when both submitted (at `now`) or
  `now >= closesAt` (at `closesAt`). Revealed input is returned unchanged.
  No function in the module sets `hidden` on a revealed record.
- `visibleTo(o, viewer)`: revealed -> both; hidden -> only the viewer's own.
- `ownerFacts(o, meals)`: paidOnTime (deposit row at or before `due.deposit`),
  scopeRespected (no change order left proposed / approved-unfunded),
  suguhan (meals term of the order).
- `moderate(text, max)`: trims, cuts to max, masks phone numbers
  (`lib/chat/filter.js`) and links, flags off-app keywords.
- `countedEntries(entries, M)`: sort by time (then id); an entry counts when
  fewer than 3 COUNTED entries of the same pair fall in the 90 days before it
  (greedy). This keeps every 90-day window at <= 3 counted jobs per pair.
- `ratingInputs(entries)` -> `{ [tukangId]: { sum, n } }` of counted entries.
  `lib/matching/inputs.js` adds them to the seed stars (ctx.ratings).
- Entries come from revealed homeowner reviews: `{ id, ownerId, tukangId, at:
  completion.doneAt, stars }`.

## Availability, lock, leaderboard
- SUBMITTED and later are not "in_progress", so the tukang is Tersedia again
  (unchanged `statusOfState`); P8 also sets `lock: false` at completion.
- `leaderboardInputs(orders, tukangId, { now })`: completed (PAID with
  completion, 90 days), onTime, quality `{ sum, n }` (collusion-capped,
  revealed only), disputes.

## Screens
- Completion screen sections by state: HELD (before photos + start, tukang
  side), IN_PROGRESS (pairs, checklist, note, submit; dispute), SUBMITTED
  (homeowner check: pairs, checklist, note, countdown, confirm; dispute),
  DISPUTED (frozen notice + dispute record), PAID (handover record, retention
  amount and release date, link to the review). The other party's part carries
  SIMULASI. One filled button per screen.
- Review screen: the homeowner's star review and the tukang's Penilaian
  Pemilik; status "hidden until both submit or <time>"; revealed: both shown
  at once. Stars use the Halloween pumpkins when Halloween is on.
- Order screen: the work card links to the completion screen; after PAID it
  shows the retention and links to the review. Pesanan shows unread
  notifications.
- `sw.js` cache `v15` with the new files.

## Testing
`tests/completion-review.test.mjs`: Properties 1-4 (200 iterations, seeded,
SEED=<n>), units (handover record, no star field, dispute freeze, checklist per
trade, retention release, auto-release per class (24/48/72 h), collusion window). Smoke: the
full flow through the router. Gates: new routes in the language and button
checks.
