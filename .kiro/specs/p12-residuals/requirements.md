# P12 Residuals: Requirements (Feature Spec, Requirements-First)

Sources: the project owner's P12 session brief (9 items in 3 priorities),
`docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, the governing
source), `.kiro/steering/` (product.md, structure.md, tech.md, pricing-rules.md,
anti-fraud.md, design.md, testing.md), STATUS.md ("Known bugs": R2 known gaps,
P11 "Found, NOT fixed") and the approved mockup (`mockup/index.html`).

Notes:
- The repo is English only. Words in quotes are UI strings; they live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- Every number comes from the Final. No other Final number changes.
- Where the brief and the Final differ, the Final wins (product.md "Source of
  truth") and the difference is reported in STATUS.md:
  - D1. Item 3 (G-11, K-7, §2.10 worked example): the Final has a grace of
    1 day before the 0,5% per day starts. The brief does not mention it. The
    grace is applied.
  - D2. Item 6 (B-27): the Final's ranking demotion lasts 30 days ("ranking
    −0,10 for 30 days"); the brief says 90 days. 30 days is applied. B-27 is
    the worker-cancellation ladder; the only strikes the app records are worker
    cancellations (B-10), so the ladder runs on the recorded strikes.
  - D3. Item 1 (D-07): the Final says "free ≤2 km (once per person per day)";
    the brief says "the first 2 km free". Read together: per person per working
    day, the first 2 km are not charged.
  - D4. Item 5 (F-18): §2.9 lists RELEASED → HELD (payout failed) but no edge
    out of HELD for the "1× automatic retry". The retry needs HELD → RELEASED.
    It is added as a guarded edge (only for a stage whose payout failed, only
    once, only after the payout account is updated).
  - D5. Item 2 (§3.8): with fewer than 5 verified Tier 2 tukang in Bandung the
    Final keeps the "ketersediaan terbatas" label. The label stays; the flow no
    longer ends there.

## Priority 1 — money correctness and demo-visible gaps

### R1. Transport (D-07, D-14, G-03)
1. THE SYSTEM SHALL compute transport per person per working day as
   Rp2.000 × max(0, km − 2), at most Rp100.000, where km is the distance from
   the tukang's domicile to the job location.
2. WHEN a tukang is booked THEN THE SYSTEM SHALL add each person's transport
   (per day × days) to the deal, the stage plan and each person's payout, and
   SHALL keep it out of the deposit base and the platform-fee base (A-01, A-05).
3. THE SYSTEM SHALL show transport as its own line in the money breakdown of
   the booking confirmation, the Scope price part and the money screen,
   labelled provisional ("sementara").
4. WHILE no tukang is chosen (the estimate) THE SYSTEM SHALL show the rule
   (rate, free km, cap, provisional) on the transport line instead of an amount
   and SHALL say it is counted from the chosen tukang's distance.
5. The rule lives in `lib/config.js` (`PRICING.transport`), nowhere else.

### R2. Tier 2 electrical, end to end (EL-01..EL-08, §3.8)
1. THE SYSTEM SHALL seed at least one tukang in Kota Bandung with a verified
   Tier 2 electrical certificate (fictional number, issuer and dates; DEMO).
2. WHEN the homeowner answers "inside the house" or "not sure" on `#/power-out`
   THEN THE SYSTEM SHALL list the certified tukang with a booking action.
3. WHEN that action is used THEN THE SYSTEM SHALL open the normal booking
   confirmation for the power-outage job and the order SHALL go through the same
   Scope gate, deposit, work, handover and release as every order, with the
   Tier 2 electrical warranty (EL-04: 30 days).
4. WHILE fewer than 5 certified tukang exist THE SYSTEM SHALL keep the
   "ketersediaan terbatas" label (§3.8).

### R3. Borongan overrun penalty (G-11, G-16, K-7, §2.10)
1. WHEN a borongan order is handed over later than the Scope end date THEN THE
   SYSTEM SHALL count the late calendar days, subtract a grace of 1 day, and
   compute 0,5% of the borongan price per remaining day, at most 5% of the
   borongan price.
2. The borongan price is the deal's buyer price (the §2.10 worked example base).
3. The deadline SHALL be extended by days the homeowner caused: a safety pause
   (D-12) and extra team days of funded change orders.
4. THE SYSTEM SHALL deduct the penalty from the lead tukang's payout of the
   final stage only (never the kenek's, G-16), return it to the homeowner as a
   new refund row, and never take more than that payout (B-07, B-08).
5. THE SYSTEM SHALL show the rule and the applied amount on the money screen.
6. Daily orders SHALL never carry this penalty.

### R4. Materials approval, 12-hour auto-approve (K-6, BH-08, BH-20, §2.10 step 4)
1. WHEN the tukang submits a shopping list (before shopping) or a reimbursement
   receipt THEN THE SYSTEM SHALL record it as waiting with a deadline 12 hours
   later.
2. WHEN the homeowner approves or rejects before the deadline THEN THE SYSTEM
   SHALL record that decision.
3. WHEN 12 hours pass without a decision THEN THE SYSTEM SHALL record it as
   approved automatically, with the time.
4. THE SYSTEM SHALL show the countdown to both sides: the homeowner's order
   screen and the tukang's (SIMULASI) view in the same order, and in the chat.
5. Approving a list or receipt moves no money (Channel A/B: no cash to the
   tukang; Channel C money flow is out of scope, see R10).

### R5. Payout failure and one automatic retry (F-18, §3.14)
1. WHEN a stage payout transfer fails THEN THE SYSTEM SHALL return every row of
   that payout to escrow, move the stage RELEASED → HELD with the reason
   "payout gagal", and notify the tukang "perbarui rekening".
2. WHEN the tukang updates the payout account THEN THE SYSTEM SHALL retry the
   payout automatically ONCE: HELD → RELEASED → PAID (→ RETENSI_DITAHAN when a
   retention is held), with new idempotency keys.
3. THE SYSTEM SHALL refuse a second automatic retry and any HELD → RELEASED move
   on a stage whose payout did not fail.
4. WHILE the account is not updated for 3 working days THE SYSTEM SHALL keep the
   funds held and show the proactive phone contact (SIMULASI).
5. Money invariants hold: balance never negative; released + remaining ==
   funded after any sequence.

## Priority 2 — back-office completeness

### R6. Strike ladder (B-18, B-19, B-27)
1. THE SYSTEM SHALL read a tukang's strikes inside the last 90 days and apply:
   1st = a written warning; 2nd = ranking −0,10 for 30 days (D2) + no new jobs
   for 3 days; 3rd = no new jobs for 14 days + a review (B-19 SLA 3 working days).
2. WHILE a tukang is barred THE SYSTEM SHALL keep them out of matching and
   refuse a new booking with them, with a reason the homeowner can read.
3. WHILE the demotion runs THE SYSTEM SHALL subtract 0,10 from the ranking
   score (never below 0).
4. THE SYSTEM SHALL show the step of the ladder where the strike is recorded
   (the ended order) and on the tukang's own profile.

### R7. Mediation decision (§2.4, §2.9, §3.13, C-04, F-12)
1. WHEN a stage is DISPUTED THEN THE SYSTEM SHALL offer the mediator's decision
   (SIMULASI): release to the tukang, refund to the homeowner, or split.
2. WHEN the mediator decides THEN THE SYSTEM SHALL move the stage (and the
   order, for the last stage) DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND /
   RESOLVED_SPLIT and move only the frozen money of that stage: the tukang's
   share (minus the 10% retention) to the tukang, the rest to the homeowner as
   a refund; materials to the store; the platform fee only on wages paid.
3. The kenek share released at the dispute is never paid twice; the kenek
   retention stays held (§3.6).
4. THE SYSTEM SHALL show the decision deadline (≤3 working days Light/Medium,
   ≤5 Heavy) and the decision on the money screen.

### R8. Sub-jobs (G-19)
1. IF the stage machinery does not extend naturally to sub-jobs THEN THE SYSTEM
   SHALL NOT fake sub-jobs and STATUS.md SHALL record the known gap with the
   reason.

## Priority 3 — visual alignment

### R9. App tokens follow the approved mockup
1. THE SYSTEM SHALL use the mockup tokens: light background #FFFFFF, card
   surface #F5F0FF, raised surface #FFFFFF; dark background #060510, card
   surface #1A1033, raised surface #221544; cards with no border, radius 16
   (hero 20), soft violet shadow; buttons with 12px radius, 48px tall.
2. Contrast floors stay: body text at least 4.5:1 everywhere (main text 7:1 as
   the gate checks), measured with `lib/contrast.js`.
3. Halloween placement rules stay unchanged.
4. THE SYSTEM SHALL show the Beranda hero banner of the mockup on the
   homeowner Beranda: gradient card, photo, "Tukang ke rumahmu", a white
   "Posting Paket" button that starts posting.

## Delivery
### R10. Verification and reporting
1. `node --check`, `node --test`, `node tests/smoke.mjs` and the browser check
   pass; the role-switch regression stays green.
2. Visual checks at 360, 390 and 412 px (id + en, light + dark).
3. STATUS.md records each item as built or not built, with the reason.
4. One commit series on a feature branch and a pull request; not merged.
