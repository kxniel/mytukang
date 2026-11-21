# Repair R2: Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5).**

## Order record (v8, `lib/order-version.js`)
Orders stored by earlier builds (v7) are not read as orders (demo data only);
their bookings still hold the calendar lock.

```
deal = {
  persons: [{ id: "tk1" | "kn1" ..., role: "tukang" | "kenek", ref, wage, dayWage, transport }],
  teamWage, transport, materials: { amount, range, channel: "A" | "B", inEscrow }, escrowMaterials,
  price (= seller_payout), fee, firstJob, buyerPrice, depositBase, deposit, full,
  median, light, offer, blocked: null | "red" | "offer", cls, trade,
  warrantyDays (= max(class, category)), inspectionHours, rates: { tukang, kenek } }
money = frozen { buyerPrice, sellerPayout, fee, at }
stages = [{ no, wages{}, transport{}, materials, fee, retention{}, amount, state, log, ... }]
```
- Team (`teamOf`): daily = days x the AHSP market day wage per role (supervision
  to the lead); borongan = the AHSP labour cost per role; direct booking = one
  tukang at the day rate x days.
- Channel (BH-02): daily -> A (outside escrow), borongan -> B (escrow pays the
  store). A choice control is a recorded gap.
- `orderContext(ownerId)`: `firstJob` (no earlier order that got past the
  deposit or is still open) and `others` (active jobs at the owner's address).

## Money modules (`lib/escrow/`)
- `deposit.js`: `feeFor`, `depositBaseOf`, `depositFor({ base, buyerPrice, others })`, `previewMoney`.
- `states.js`: the §2.9 machine (17 states), `transition`, `path`; the same machine per stage.
- `ledger.js`: kinds deposit, stage_fund, topup, payout_return (in); stage_release,
  fee, retention_release, refund, forfeit_team, forfeit_platform (out); rows carry `to`.
- `stages.js`: `stagePlan` (composition per stage), `markFunded`, `fundStage`
  (several at once), `startStage`, `submitStageProof` (timer), `confirmStage`,
  `autoReleaseStages`, `releaseStage` + `settlePayout` (fail -> HELD),
  `releaseStageRetentions`, `disputeStage` (kenek share released),
  `openNegotiation` / `agreeNegotiation` / `sweepNegotiations`, `moneyOf` (per person).
- `cancel.js`: bands (> 48 free, > 24 mid, <= 24 late), 90/10 split everywhere,
  `splitTeam` (proportional), tukang path (full refund + strike).

## Order flow (`lib/order.js`, `lib/completion.js`, `lib/change-order.js`)
- `payDeposit` (Rp0 allowed when the address cap is reached) -> HELD; `markFunded`.
- `startWork` needs Stage 1 fully funded. The last stage = the handover:
  SUBMITTED -> RELEASED -> PAID -> RETENSI_DITAHAN; at the warranty end every
  stage's retention is paid and the order goes RELEASED -> PAID.
- `negotiate` / `agree` sync the order for the last stage; `scopeNotPossible`
  after a rejected change order: LINGKUP_TIDAK_DAPAT_DILAKSANAKAN -> REFUNDED.
- Change orders: `priceChange(deal, basis)` from AHSP (`priceAhsp` at the locked
  rates) or extra days; fee via `feeFor(labour, { used })`; photo required;
  `kind: "safety"` sets `o.pause` (72 h) checked by `isPaused`.
- Offers: `offerBounds(deal)` against the median team wage; `pages/book.js`
  builds the order at the offered wage; no offer functions on a booked order.

## Screens
`pages/book.js` (fee, total, Channel A materials range, offer box, anti-bypass
warning), `pages/booking.js` (tukang cancel, change-order form with basis +
photo + kind, scope stop), `pages/escrow.js` (stage composition, top-up, per-person
ledger), `pages/complete.js` (stage timer, negotiation, dispute only on a
submitted stage), `pages/chat.js` (no offers; fixed warning), `pages/power-out.js`
(Tier 2 in-app), `components/rank.js` (`rankBadge`), `components/ahsp-card.js`
(price ranges + note + warning), `pages/leaderboard.js` / `pages/search.js` (SIMULASI).

## Data
`data/prices.js`: `range: { tier: [min, max] }`, `city`, `sampledAt`, `source`;
`tierMid` is the arithmetic basis only. `data/catalog.js`: `CERTIFIED_JOBS`
(EL-07, EL-08). `data/tukang.js`: no badge.

## Enum renames (code, specs, steering, STATUS, tests; UI strings unchanged)
- Work class: `ringan` -> `light`, `sedang` -> `medium`, `berat` -> `heavy`
  (`ORDER.warrantyDays`, `ORDER.inspectionHours`, `WORK_CLASS.lightBelowHours`,
  `WORK_CLASS.heavyAboveDays`, `CLASSES`, i18n keys `wc.class.*`, `wc.why.band.*`).
- AHSP pay basis: `harian` -> `daily` (`labour.daily`, `totals.daily`,
  `ahsp.labourTotal.daily`, `ahsp.total.daily`).
- AHSP supervision roles: `kepala` -> `head`, `mandor` -> `foreman` (`ROLES`,
  wage bands, `ahsp.role.*`, `ahsp.why.*`).
- Availability: `mudik` -> `homecoming` (state, filter reason), `mudikUntil` ->
  `homecomingUntil`, `onMudik` -> `onHomecoming`.
- Kept: the escrow state names (the Final's own §2.9 names) and the glossary
  terms tukang, kenek, borongan used in the steering's English text.
