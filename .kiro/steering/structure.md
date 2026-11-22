# Structure — MyTukang
Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). If this file and the Final disagree, the Final wins. A rule found only in a legacy document has no force.

## Stack (locked)
- Vanilla HTML, CSS, and JavaScript. No build step, no framework, no bundler. Tooling (fast-check, Playwright) is installed once via `npm install` as devDependencies and is NOT deployed.
- Data: IndexedDB for app data, localStorage for session and preferences. Service Worker: cache-first for static assets, network-first with cache fallback for data. Photos are compressed client-side before saving (max 800px, JPEG quality 0.7).

## Folder structure
- index.html (entry point, app shell), manifest.webmanifest (PWA manifest), sw.js (hand-written Service Worker).
- pages/ — one module per main screen (home, login, posting, estimate, tukang list, tukang profile, booking with the Scope of Work gate, chat, orders, complete, review, leaderboard, profile, Tukang Mode job feed with Permintaan on top (pages/requests.js, rendered by home), earnings in Akun).
- components/ — reusable UI: bottom-nav (docked; owner 3 tabs Rumah / Pesanan / Chat, worker 3 tabs Beranda / Pesanan / Chat since owner decision K-13 of 22 Nov 2026: Permintaan is the top of Beranda), tukang card, job card (job feed card, 15 elements), price tier (3 tiers + rate light), demo button (ONE DEMO marker per screen; after login it opens the demo panel, which holds every demo control), sheet/modal.
- lib/ — pure logic only (pure functions, no I/O): pricing (AHSP estimate + materials), work class, leaderboard (E-25), escrow (simulation + the §2.9 state machine), ranking (E-11 + anti-farming), borongan (price, termin, overrun penalty — G-01–G-20), materials channels (Channel A/B/C, receipt checks — BH-01–BH-35), plat (kecamatan → plat mapping; expansion order), otp (simulation OTP), holidays, distance.
- data/ — seed data: sample tukang + plat labels, sample building-material stores, seed material prices + dates, kecamatan → plat mapping (plate D first, then K), the 2026–2027 holiday calendar.
- tests/ — unit + property tests run by `node --test`, plus the smoke suite `tests/smoke.mjs`. Test rules: `.kiro/steering/testing.md`.
- Rules: one module per main screen. Components are reused, never duplicated. Business logic lives ONLY in lib/ as pure functions so it can be property-tested. No business logic inside page files. The word for the work team is `team` / `TeamMember` — NOT `crew` (Kiro Crew is a Kiro multi-agent orchestration product, not a tukang team).

## Data model (31 entities)
1. User (id, phone, name, role, sessionExpiry) — one phone number = one account with one or two sides (homeowner, worker); the worker side is anchored to one NIK, stored only as a keyed hash (Keputusan §3.29, B-23).
2. TukangProfile (userId, skills[] verified per skill, area, plat, dailyRate, hours, overtimeRate, rating, jobsCompleted, verified, homecomingUntil, rateUpdatedAt = the date of the rate, nikHash = the NIK anchor of the worker side) — reputation separated per role; label "Plat D · Kota Bandung" (Indonesian UI string).
3. HomeownerProfile (userId, name, village, district, jobHistory[], ownerRating) — ownerRating = objective behaviour facts (cancellations, no-shows, on-time payment) (F-23).
4. Job (id, ownerId, package [Renovasi/Finishing/Perbaikan], type, category, area, rooms, floors, photos[], status) — work class locked after posting; 19 core questions + 4–8 per trade.
5. Estimate (jobId, laborCost, materials[], totalHemat, totalStandar, totalPremium, trafficLight) — total = sum of volume × unit price; rate light from the median.
6. Material (name, brand, tier, unitPrice, unit, storeId, updatedAt) — prices older than 30 days are marked unverified.
7. Booking (id, jobId, tukangId, scope, class, price, tier, schedule, warranty, status) — scope locked at booking; deal price locked.
8. Scope (bookingId, tasks[], notIncluded[], materials, team, schedule, price, completionCriteria, warranty, changeRules, dailySchedule, safety, approvedBy[]) — 11 parts (§3.1); approved by BOTH parties BEFORE the deposit (blocking gate).
9. SubJob (id, bookingId, trade, price, paySystem [Daily/Borongan], status) — a package is split per trade; funds released per completed sub-job; NOT a "job" for ranking (E-19).
10. Escrow (bookingId, deposit, funded, released, remaining, retentionHeld, status) — balance never negative; released + remaining == funded; state machine below.
11. Termin (id, bookingId, stageNo, amount, funded, status) — termin = stage; fully funded BEFORE it is worked (A-03); the deposit counts toward Stage 1 and the homeowner tops up any Stage-1 shortfall before work starts.
12. MaterialPurchase (id, terminId, channel [A/B/C], items[], storeId, amount, receiptNo, receiptPhoto, sitePhoto, approvedBy, autoApprovedAt, status) — the Three Materials Channels (§3.19); Channel C is receipt-first reimbursement only (cap Rp250.000 per disbursement, Rp500.000 per day per tukang); receipt numbers feed the receipt registry (BH-35). No cash advance of any form.
13. TeamMember (orderId, personId, role [tukang/kenek/partner], dailyRate, days, transportFee, subEscrowStatus, checkedIn, checkedOut, confirmedWage) — kenek wage 65–85% of tukang wage; GPS + photo + time check-in per member.
14. SubEscrow (teamMemberId, amount, status, releasedAt) — per person; payout direct to each person's account; kenek money never passes through the tukang's hands.
15. KenekReceipt (subEscrowId, amount, confirmedBy [automated phone call], confirmedAt) — the "Upah saya dipotong" button opens a dispute with the receipt as evidence.
16. KenekPool (kenekId, skills, rating, jobsCompleted, available) — kenek pool with portable reputation.
17. Penalty (id, bookingId, personId, type, amount, base [that day's team wages], status) — 2% → 5% → 10%; cap = the funds still in escrow for that job when the offence occurs (B-07); lapses if there is no payout to deduct from (B-08); force majeure = no penalty/strike.
18. Strike (id, personId, identityHash, bookingId, type [strike/light], reason, issuedAt, expiresAt, appealStatus) — 3 in 90 days = stop until reviewed; 90-day decay; 5 clean jobs erase 1; attached to the identity, not the account (B-18–B-23, B-28); homeowner strikes per §1.15; side scope per Keputusan §3.29: service strikes affect only the side that earned them, fraud strikes count on both sides, safety closures close the side or both as the code says.
19. Badge (id, tukangId, type [Kompetensi Listrik / Terverifikasi], issuedBy, validUntil) — "Kompetensi Listrik": BNSP/LSP certificate OR training + 3 supervised jobs; maximum 3 years.
20. Survey (id, jobId, cost [Rp50.000, provisional], paidAt, result, referred) — MANDATORY for Renovasi; paid first → result → booking.
21. Waitlist (kecamatan, category, tukangId, joinedAt, reopenDate, notified) — visible queue + reopen date + notification.
22. Payout (id, escrowId, teamMemberId, amount, status, paidAt, failureReason) — T+1 working day; a failed transfer returns the funds to HELD (F-18); the 10% team-wage retention is held until the warranty ends.
23. ChangeOrder (id, bookingId, description, photo, price, status, approvedBy[]) — escrow is topped up BEFORE the extra work; de minimis <Rp50.000 AND <15 minutes; total maximum 50% of the deal price.
24. Dispute (id, bookingId, stageId, photos[], reason, status, decidedBy, decidedAt) — objections require a photo + a reason; maximum 2 per stage; mediator decides within ≤3 working days (Light/Medium) or ≤5 (Heavy).
25. Notification (id, userId, type, title, body, orderId, read) — in-app notifications (demo: local list, no push service).
26. Favorite (userId, tukangId) — favourites appear first in search; 1-tap rebook ("Pesan lagi" — Indonesian UI string; English UI: "Book again").
27. Chat (bookingId, messages[], phoneHidden) — real numbers hidden until the deposit is paid; number filter (simulated in the demo).
28. Review (bookingId, reviewerId, rating, text, visible) — double-blind 48 hours, one per job; only from completed and paid orders; collusion cap E-17.
29. PenilaianPemilik (Homeowner Assessment, AD-12: bookingId, tukangId, paidOnTime, cancellations90d, suguhanAsPromised, clearCommunication, polite, text ≤140 chars, visible) — facts, not stars; simultaneous disclosure (hidden until both submit or 48 hours).
30. Store (id, name, distance, lat, lng, prices[]) — nearest offline building-material store.
31. AuditLog (id, entity, entityId, fromStatus, toStatus, actor, at, idempotencyKey) — one row per state transition and money movement (§2.9 gate 2, §3.14); append-only.
- State machine (booking): draft → posted → matched → booked → in-progress → done → reviewed. State machine (review): hidden → revealed (one way, cannot go back).

## Escrow state machine (Keputusan Final §2.9 — implement EXACTLY)
```
DRAFT → MENUNGGU_DEPOSIT → HELD → IN_PROGRESS → SUBMITTED → RELEASED → PAID
    ↘ DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND / RESOLVED_SPLIT
    ↘ NEGOSIASI → SUBMITTED (agreement) / DISPUTED (escalated to mediation)
    ↘ CANCELLED → REFUNDED
    ↘ EXPIRED (deposit not paid within 24 hours) → auto-cancelled
RELEASED → HELD (payout failed — F-18)
PAID → RETENSI_DITAHAN → RELEASED (retention released after the warranty period)
IN_PROGRESS → LINGKUP_TIDAK_DAPAT_DILAKSANAKAN → REFUNDED (after the pro-rata settlement)
```
- Permitted transitions (From → To: trigger; who):
  - DRAFT → MENUNGGU_DEPOSIT: both parties approve the Scope; system.
  - DRAFT → CANCELLED: an approval gate expires (tukang 24 hours / homeowner 48 hours); system.
  - MENUNGGU_DEPOSIT → HELD: the gateway confirms the deposit (verified webhook); system.
  - MENUNGGU_DEPOSIT → EXPIRED: deposit not paid within 24 hours; system.
  - HELD → IN_PROGRESS: tukang + kenek check in with GPS + photo + time (preflight: Scope approved + Stage 1 fully funded + identities verified).
  - HELD → CANCELLED → REFUNDED: cancellation before work, per §2.5.
  - IN_PROGRESS → SUBMITTED: the tukang presses "Selesai" + before/after photos; the inspection clock starts when the handover is signed (or per C-12).
  - SUBMITTED → RELEASED: homeowner confirms / "Cairkan sekarang", OR the inspection period ends without objection.
  - SUBMITTED → DISPUTED: "Sengketa" during the inspection or warranty period; only the disputed portion is frozen.
  - SUBMITTED → NEGOSIASI: direct settlement opened (§3.13); inspection and auto-release PAUSE.
  - NEGOSIASI → SUBMITTED: agreement recorded. NEGOSIASI → DISPUTED: 7 calendar days without agreement, or a party escalates.
  - DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND / RESOLVED_SPLIT: the mediator decides.
  - RELEASED → PAID: the Payment Partner transfers to each person's account (T+1 working day).
  - RELEASED → HELD: the payout transfer fails; funds return to escrow with the reason "payout gagal" (Indonesian UI string) (F-18).
  - PAID → RETENSI_DITAHAN: stage payout complete; 10% of team wages stays held (C-06).
  - RETENSI_DITAHAN → RELEASED: the warranty period ends without a claim; system.
  - IN_PROGRESS → LINGKUP_TIDAK_DAPAT_DILAKSANAKAN: the original scope cannot be carried out and the change order is rejected; pro-rata stop without strike/penalty (§2.7).
  - LINGKUP_TIDAK_DAPAT_DILAKSANAKAN → REFUNDED: the pro-rata settlement is complete; the remainder is refunded to the homeowner.
- There is NO material-advance status. Material purchases are MaterialPurchase records under the Three Materials Channels and never release cash to the tukang.
- Unbreakable gates: (1) a transition is allowed ONLY from a listed status — any other transition is rejected; (2) every transition logs who, when, from which status, to which status (AuditLog); (3) every money movement has an idempotency key; (4) `buyer_price` and `seller_payout` are calculated once at booking and recorded — never recalculated at payout; (5) money transactions are immutable; refunds/clawbacks/chargebacks are NEW rows referring to the old rows; (6) escrow balance changes inside a strict database transaction with row-level lock; (7) the deposit status on the server is the single source of truth — a screenshot never changes the status.
- Kill switch (§3.14): an abnormal escrow outflow freezes ALL payouts, automatic and manual, until a human reviews it.

## Plate geography (seed data)
- Kecamatan → plat mapping (plate D first, then K). Unit = one plate code (H-01). Expansion order: D → K → F → Z → B (split into 4) → H → AB → T. Seeding per plate (H-02–H-04): core cluster 20–50 tukang, first 2–3 categories; expansion within a plate follows the E-06 trigger; moving plates follows H-04. Label "Plat X · Kabupaten/Kota" (Indonesian UI string) on tukang profiles and job cards. Quota: maximum 10 active tukang per category per kecamatan.
