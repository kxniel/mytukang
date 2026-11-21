# P12 Residuals: Design

Business logic stays in `lib/` as pure functions; pages only render and call
the `...Now` storage wrappers in `lib/order.js` (structure.md "Rules").

## R1. Transport (`lib/pricing/transport.js`, new)
- `PRICING.transport = { perKm: 2000, freeKm: 2, maxPerPersonDay: 100000,
  provisional: true }` in `lib/config.js` (replaces `transportPerPersonDay: null`).
- `transportPerDay(km)` = min(max, round(perKm × max(0, km − freeKm))); unknown
  distance = 0 and `known: false`.
- `transportOf({ km, persons, days })` = `{ km, perDay, persons, days, amount }`.
- Distance = straight line between the tukang's domicile kecamatan centre and
  the job kecamatan (`lib/matching/geo.js`), rounded to 0,1 km. The demo has no
  street addresses, so the screen labels it as a demo distance.
- `dealFor` (lib/order.js): the team comes from the AHSP estimate (or one tukang
  at the day rate); every person gets `transport = perDay × days` (the kenek
  travels with the team, same distance). `deal.transportRule = { km, perDay,
  provisional }`. Transport stays outside the deposit base and the fee base.
- The estimate (`priceAhsp`): no tukang yet, so `transport.amount = null` and
  `transport.rule` carries the numbers; the AHSP card shows the rule line.
- Screens: book.js price rows + Scope price part (`components/scope-card.js`)
  + money screen rows: "Transport (sementara)" with "km · Rp/orang/hari".

## R2. Tier 2 electrical
- Seed `t23` in Kota Bandung (base Bojongloa Kaler, skill `electrical`,
  `certificates: [{ kind: "electrical_tier2", status: "verified", scheme,
  number, issuer, validUntil, checkedAt }]`, all fictional, DEMO).
- `pages/power-out.js` inside card: list each certified tukang (avatar, name,
  rating, km) with a tonal "Pesan" link to `#/book/<id>?job=power_out`.
- `pages/book.js`: `job=power_out` sets skill `electrical`, trade
  `electrical` (deal warranty 30 days, EL-04) and shows the NIDI/SLO warning
  (EL-05) once. `dealFor` accepts `trade` from the booking target.

## R3. Borongan overrun (`lib/borongan.js`, new)
- `overrunOf({ price, endIso, doneIso, extraDays }, R = BORONGAN.overrun)` →
  `{ lateDays, graceDays, days, pct, amount, cap }`; `BORONGAN.overrun =
  { pctPerDay: 0.5, graceDays: 1, capPct: 5 }` in config.
- `extraDays(o)`: safety-pause days (ceil) + funded change-order `basis.days`.
- At handover (`submitCompletion`) a borongan order stores
  `completion.overrun`; daily orders store null.
- `releaseStage` for the last stage: when `o.completion?.overrun?.amount > 0`
  the lead's row is reduced by min(amount, lead row) and a `refund` row
  `<id>:overrun` to "owner" carries it. The kenek rows are untouched.
- Money screen: a row "Denda keterlambatan borongan" with the rule line and the
  amount (0 before the handover; a preview line when the deadline has passed).

## R4. Materials approval (`lib/materials.js`, new)
- Order field `materials: [{ id, kind: "list" | "receipt", items, amount,
  at, dueAt, status: "waiting" | "approved" | "rejected" | "auto_approved",
  decidedAt }]`; `MATERIALS.autoApproveHours = 12`.
- `submitMaterials(o, { kind, items, amount, now })` (states HELD /
  IN_PROGRESS), `decideMaterials(o, { id, approve, now })` (before dueAt),
  `sweepMaterials(o, now)` (auto-approve AT dueAt), `waitingMaterials(o)`.
- `sweep` in lib/order.js calls `sweepMaterials`; `announce` adds the chat line
  and both notifications when one auto-approves.
- Screens: order screen decision card "materials" (homeowner: approve / reject
  + countdown) placed after "change"; the SIMULASI tukang form in "Pilihan
  lain"; the tukang-side countdown line in that form's list and in the chat
  pinned area.

## R5. Payout retry (`lib/escrow/states.js`, `lib/escrow/stages.js`)
- EDGES: HELD gains RELEASED. `transition` refuses HELD → RELEASED unless
  `reason === "payout_retry"`.
- Stage fields: `payout: { failedAt, reason: "payout_failed", accountUpdatedAt,
  retried, retriedAt }`.
- `settlePayout(o, n, { failed: true })` (exists) also records `payout`.
- `updatePayoutAccount(o, { n, now })` records the update and calls
  `retryPayout`: refused if not failed or already retried; re-books the release
  rows with keys `<...>:retry` (same amounts as the returned rows), moves
  HELD → RELEASED (`payout_retry`) and settles PAID / RETENSI_DITAHAN.
- Order level: the last stage's failure moves the order RELEASED → HELD too
  (`completion.release` when the simulated transfer fails); the retry moves it
  HELD → RELEASED → PAID → RETENSI_DITAHAN. `payoutFailed(o)` guards
  `startWork`, cancel and the decision card.
- Demo trigger (SIMULASI): a toggle on the money screen "Simulasikan transfer
  gagal" (`o.sim.failNextPayout`) consumed by the next payout.
- `PAYOUT.retryWithinWorkingDays = 3`; after it the screen shows the
  proactive phone line (SIMULASI).

## R6. Strike ladder (`lib/strikes.js`, new)
- `STRIKES = { windowDays: 90, demotion: 0.10, demotionDays: 30, barDays: { 2: 3,
  3: 14 }, reviewWorkingDays: 3 }` in config.
- `ladderOf(strikes, now)` → `{ count, step: 0..3, warning, demotion: { amount,
  until } | null, barUntil | null, review }` (strikes inside the window; the
  effects of strike n start at strike n's time).
- `strikesFromOrders(orders, tukangId)` = `strikesOf` (exists).
- Matching: `checkTukang` adds reason `barred` (ctx.bookings gives the orders),
  `scoreOf` subtracts the active demotion (`inputs.demotion`).
- Booking: `dealFor` gets `blocked: "barred"` when barred.
- Screens: ended card shows the ladder step; the worker profile shows the
  standing to the tukang themself (tukang mode) and a neutral "not taking new
  jobs until <date>" to the homeowner when barred.

## R7. Mediation (`lib/escrow/stages.js` `resolveStage`)
- ACTORS gains `mediator`.
- `resolveStage(o, { n, outcome: "release" | "refund" | "split", share, at })`:
  frozen persons = every non-kenek person of the stage (+ funded change orders
  of the stage on the lead). q = 1 / 0 / share (0,25 / 0,5 / 0,75).
  Per frozen person: gross = wage + transport (+ change-order labour); paid =
  round(gross × q); retention = round(retention × q); row = paid − retention.
  Materials always to the store. Fee to the platform = round(fee × (kenek wages
  + q × frozen wages) / all wages). Refund = the rest of the frozen money.
  Retention held = frozen persons' kept retention + the kenek retention.
- Stage → RESOLVED_*; when it is the last stage the order moves too and gets
  `retention` (until = decision + warranty) and `completion.doneAt` when a
  completion exists. `releaseStageRetentions` / `retentionHeld` also cover
  resolved stages with a held retention (ledger rows only, no state move).
- Deadline: `F12 = { light: 3, medium: 3, heavy: 5 }` working days from the
  dispute (`ORDER.mediationWorkingDays`).
- Screen: the money screen shows a SIMULASI mediator card for the disputed
  stage (3 tonal buttons, one per outcome); the completion screen's dispute
  card links there.

## R8. Sub-jobs
- A post is one job of one trade and an order has one team; stages split time,
  not trades. Sub-jobs need a multi-trade package, a team per sub-job, a lead
  and backups (§3.10). Not built; STATUS.md "Known bugs".

## R9. Tokens and the hero (`css/app.css`, `lib/tokens.js`, `pages/home.js`)
- Light: `--bg #FFFFFF`, `--surface #F5F0FF`, `--surface-2 #FFFFFF`; dark:
  `--bg #060510`, `--surface #1A1033`, `--surface-2 #221544`; `--shadow`
  0 4px 16px rgba(91,33,182,.08) (dark rgba(0,0,0,.4)), `--shadow-2`
  0 8px 24px rgba(91,33,182,.12); `--radius 16px`, `--r-btn 12px`.
- `.card`: no border. Inputs, options, the search bar, sheets and the header
  sit on `--surface-2`. Buttons 12px radius, 48px tall.
- Dark chip tint #2A1B4E (mockup); primary dark text stays #030712 (gate 6).
- Hero (`.hero`, homeowner Beranda, above "Tersedia Hari Ini"): 160px, 20px
  radius, gradient #5B21B6 → #2E1065, the lavender blob, the painter photo
  `assets/photos/tukang-3.jpg` in the right corner, title 22/700 white,
  white "Posting Paket" button (`#/post`). White on #5B21B6 is 8.98:1. The
  carousel dots of the mockup are left out (there is one slide only).
  Halloween: the cobweb sits on the hero's top-left corner (mockup), never on
  the button.
