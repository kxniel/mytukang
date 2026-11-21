# Leaderboard, Stage Escrow and Earnings (P9): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5).** The Final wins over this design. Repair R2 superseded the parts listed here (see `.kiro/specs/repo-repair-r2/design.md` for the current model):
- "Stage 1 = the deposit" is gone: a stage is a termin with its own cost composition; the deposit counts toward Stage 1 and the homeowner tops up the shortfall before work starts (§2.10).
- The `balance` row is gone (unfunded money is never recorded as funded); `funded = deposit + stage_fund + topup`.
- Releases are per person (`stage_release` rows with `to`), the fee is its own row, the retention is carved out at every stage (stage PAID -> RETENSI_DITAHAN) and released per person at the warranty end.
- Stages before the last auto-release at the class inspection window (C-01); a dispute freezes only the disputed stage.
- The profile shows only the leaderboard badge + rating (E-25); the quality component uses the E-14 Bayesian rating.
- "Tawar harga" happens before booking and never re-plans stages.


## Overview
Pure logic in new modules, thin storage readers, three screens touched or added.
`lib/escrow/states.js` does not change: stages live inside IN_PROGRESS.

```
lib/escrow/stages.js   stage plan, funding, start, proof, confirm + release, money view (pure)
lib/escrow/ledger.js   + kinds stage_fund (+1) and stage_release (-1)
lib/leaderboard.js     job facts, eligibility, components, score, boards (pure)
lib/earnings.js        penalty amounts, day types, month view (pure)
lib/standing.js        readers: facts from stored orders + sample history; earnings sources
data/sample-history.js DEMO completed / unpaid / open jobs of sample tukang (leaderboard)
data/sample-earnings.js DEMO paid jobs + penalties for the tukang profile (Oct-Nov 2026)
pages/leaderboard.js   #/leaderboard?city=&skill=   (design.md screen 19)
pages/earnings.js      #/earnings?m=YYYY-MM         (design.md screen 24, mockup 11)
pages/escrow.js        money view, stage list + fund button, cash exception
pages/complete.js      stage start / progress proof / confirm for stages before the last
```

## Config (`lib/config.js`)
- `ORDER.stages = { maxStages: 3, threeFromDays: 3 }` (proposal, needs approval).
- `LEADERBOARD = { weights: { quality: 0.30, punctuality: 0.20, honesty: 0.20,
  warranty: 0.15, response: 0.15 }, windowDays: 90, startScore: 50,
  priorJobs: 3, responseHours: 24 }`. Weights and window and start score are
  binding (tech.md); `priorJobs` (smoothing) is a proposal.
- `PENALTY = { late_1_2h: 2, late_2_4h: 5, late_4h: 10, no_show: 10, noticeCut: 50 }`
  (product.md, percent of that day's team wage).

## Stage plan (B1)
```
stagePlan(deal, { days }):            (repair R2; Keputusan Final §2.10)
  n = deal.full ? 1 : days >= threeFromDays ? 3 : 2
  every component split over n stages (equal floors, remainder on the last):
    wages[person], transport[person], escrow materials, platform fee
  retention[person] = round(10% x wages[person])   (C-06, per stage)
  amount = sum of the stage's own components
order.stages = [{ no, wages, transport, materials, fee, retention, amount,
                  state (the §2.9 machine), log, startedAt, proof, autoReleaseAt,
                  confirmedAt, releasedAt, paidAt, by, negotiation, dispute }]
```
The deposit counts TOWARD Stage 1 (`isFunded` reads deposit + stage_fund
rows); when it is smaller than Stage 1 the homeowner tops up the shortfall
before work starts; when it is larger the rest carries over to Stage 2.

## Funding and release (B2-B5, C1-C4)
- `fundedBase(o)` = deposit + stage_fund rows. `isFunded(o, n)` = fundedBase >=
  sum of amounts 1..n (read from the ledger, never from a flag).
- `fundStage(o, { n, now })`: HELD or IN_PROGRESS; funds every stage up to n
  in one `stage_fund` row (A-03), key `<id>:stage:<n>:fund`; already funded = replay.
- `startWork` (HELD -> IN_PROGRESS) needs Stage 1 fully funded and starts it.
- `startStage(o, { n, now })`: IN_PROGRESS, n >= 2, stage n-1 finished or parked
  in a dispute / negotiation, n funded, work not paused by a safety change order.
- `submitStageProof(o, { n, now, photos })`: n < last, started, >= 1 stamped
  photo; stage -> SUBMITTED; its class inspection timer starts (C-01).
- `confirmStage(o, { n, now })` (homeowner, before the deadline) or
  `autoReleaseStages(o, now)` (silence, AT the deadline): `releaseStage` writes
  one `stage_release` row per person (`to`), the store row and the `fee` row,
  then `settlePayout`: RELEASED -> PAID -> RETENSI_DITAHAN (the retention stays
  held). A failed transfer: RELEASED -> HELD with `payout_return` rows (F-18).
- Last stage: `submitCompletion` needs every earlier stage finished or parked,
  the last funded and started; `release()` releases it the same way and moves
  the order SUBMITTED -> RELEASED -> PAID -> RETENSI_DITAHAN. At the warranty
  end `releaseRetention` pays every stage's retention per person.
- Disputes (`disputeStage`): SUBMITTED (or NEGOSIASI) stage -> DISPUTED; only
  that stage is frozen; the kenek share of it is released (§3.6).

## Money view (B8, C3) - `moneyOf(o)`
```
total      = buyer price + funded change orders (price + fee, topup rows)
funded     = deposit + stage_fund + topup          (no balance row: never unfunded money)
released   = stage_release + fee + retention_release - payout_return
returned   = refund + forfeit_team + forfeit_platform           (cancellation only)
held       = ledger balance; retention = held part kept for the warranty
heldNow    = held - retention
notFunded  = total - funded (0 once the order ended)
remaining  = held + notFunded
```
Invariant tested (Property 2): released + remaining = total for every
funding / release / top-up sequence (cancellation is covered by Property 1).
Screen lines: "Ditahan sekarang" (heldNow), "Sudah dibayar ke tim" (released),
"Sisa" (remaining, with "belum didanai" meta), "Ditahan untuk garansi"
(retention: the held amount and date, or before completion the planned 10%).

## Leaderboard (A1-A8)
Job fact (from an order via `factOf(o)`, or from `data/sample-history.js`):
```
{ id, tukangId, skill, doneAt, completed, paid, stars | null, onTime, honest, clean, responseHours }
```
- `eligible(f)` = completed === true && paid === true && finite doneAt.
- `factsFor(facts, tukangId, skill, now)` = eligible, same tukang + skill, doneAt in (now-90d, now].
- Component c = 100 * (sum of v + 0.5 * k) / (n + k), k = priorJobs. n = 0 -> 50.
  v: quality (stars-1)/4 over facts with stars; punctuality onTime; honesty
  honest; warranty clean; response max(0, 1 - hours/24).
- score = sum of weight x component (exactly 50 with no facts).
- E-22 gate (correction round): `cappedFacts(facts)` = eligible facts through
  `capPairs` (the review module's greedy cap, extracted from `countedEntries`
  so both use one rule; 3 jobs per homeowner-tukang pair per 90 days, over the
  pair's whole history, across skills). `inputsFor` reads only capped facts, so
  a dropped job adds nothing to any component. `gateOf(inputs)` = { jobs, owners
  (distinct `ownerId`), needJobs 5, needOwners 3, ranked }. `board` keeps only
  ranked rows; `rankOf` returns { ranked, rank, progress, isNew, score } so the
  profile shows the rank, the progress line, or "Tukang Baru" + 50. Facts carry
  `ownerId` (orders: `o.ownerId`; samples: fictional homeowners). Config:
  `LEADERBOARD.gate = { minJobs: 5, minOwners: 3 }`.
- `isNew(facts, tukangId)` = no eligible fact at all (any skill, any time) -> "Tukang Baru".
- `board({ city, skill, tukang, facts, now })`: tukang whose `city` = city and
  whose skills include skill; sorted by score, then counted jobs, then name.
- `cities(tukang)`, `skillsIn(city, tukang)`: only places and skills that exist.
- Order facts come from the stored orders of the homeowner side (the demo's
  "server" for public reputation, read with `getAs`), so both roles see the
  same board; sample history is DEMO.
- Profile rank: `rankOf(tukang)` = position on the board of its city and its
  first skill (replaces the national `leaderboardRank`).

## Earnings (D1-D6)
- `penaltyAmount({ kind, dayWage, notice })` = round(dayWage x pct / 100), halved with notice.
- `dayType({ jobs, penalty })`: jobs > 0 && penalty > 0 -> "penalty"; jobs > 0
  -> "income"; else "none". `DAY_COLOR = { income: "violet", none: "grey", penalty: "red" }`.
- `monthView({ jobs, penalties, year, month, today })`: jobs = [{ id, title,
  days: [iso], perDay }]; penalties = [{ jobId, day, kind, amount }] (dropped
  when the day is not a job day of that job). Returns days (with income,
  penalty, net, type, entries), job rows (gross, deduction, net), gross,
  deductions, total, daysWorked, jobCount. No fee field exists.
- Sources: sample jobs at the profile's day rate (DEMO) + the tukang's own
  PAID orders in tukang scope (released amount spread over the job days).

## Screens
- Leaderboard: title + "Per kota/kabupaten dan keahlian · 90 hari", city chips,
  skill chips (links, 48 px), rows as `<details>`: rank, initials avatar, name,
  "Tukang Baru" tag, counted jobs, score; detail = five components (plain name,
  meaning, value) and the weights.
- Earnings: mockup patterns (`.earn-hero`, `.monthbar`, `.cal`, `.jobrow`,
  `.sumrow`). The calendar card is widened to 4 px from the screen edge so each
  of the 7 columns is >= 48 px at 360 px; job days are buttons opening a
  bottom sheet (`.sheet-wrap`, close button only); a legend names the types.
- Escrow screen: SIMULASI label (existing `escrow.notReal`), money view card,
  stage list with the one fund button (filled, the screen's main action when a
  stage is unfunded), cash exception `<details>` with the warning only.
- Completion screen: for a stage before the last: start (needs funding; else a
  link to the escrow screen), proof photos, owner confirm; the last stage is P8.
- Order screen: work card names the current stage; held card shows the four
  money lines in plain words.
- Akun drawer: "Peringkat tukang" link (both roles), "Penghasilan" (tukang).

## Testing
`tests/leaderboard-escrow.test.mjs`: Properties 1-4 (200 iterations, seeded,
SEED=<n>), mutation-checked by hand; units: weights sum to 1.0, penalty is the
only red type, no red without a job, stage plan sums, no fee field, per-domicile
boards. P8 / gates / smoke helpers run the stages before the handover. Browser
check covers the three screens at 360 / 390 / 412 px, id + en, light + dark.
