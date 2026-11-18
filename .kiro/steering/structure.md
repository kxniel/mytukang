# Structure — MyTukang
## Stack (locked)
- Vanilla HTML, CSS, and JavaScript. No build step, no framework, no bundler. Tooling (fast-check, Playwright) is installed once via `npm install` as devDependencies and is NOT deployed.
- Data: IndexedDB for app data, localStorage for session and preferences. Service Worker: cache-first for static assets, network-first with cache fallback for data. Photos are compressed client-side before saving (max 800px, JPEG quality 0.7).
## Folder structure
- index.html (entry point, app shell), manifest.webmanifest (PWA manifest), sw.js (hand-written Service Worker).
- pages/ — one HTML file per main screen: home.html, login.html (language selector + two doors), posting.html (Package screen 0 + 19 core questions + per-trade questions), estimate.html, tukang-list.html (maximum 5 tukang), tukang-profile.html, booking.html (Scope of Work gate), chat.html (chat BETA), orders.html, review.html, leaderboard.html, profile.html, tukang-feed.html (Tukang Mode job feed), requests.html (Tukang Mode incoming requests), earnings.html (earnings calendar, drawer).
- components/ — reusable UI: bottom-nav.js (exactly 4 tabs + drawer), tukang-card.js, job-card.js (job feed card, 15 elements), price-tier.js (3 tiers + rate light), demo-badge.js (ONE DEMO marker per screen), modal.js.
- lib/ — pure logic only (pure functions, no I/O): pricing.js (AHSP estimate + materials), work-class.js (automatic work class), leaderboard.js (scores and ranking), escrow.js (escrow simulation + state machine), ranking.js (tukang ranking score E-11 + anti-farming), borongan.js (borongan price, milestones, material advance, delay penalty — G-01–G-20), plat.js (kecamatan → plat mapping; expansion order), otp.js (simulation OTP), holidays.js (holiday calendar), distance.js (distance and radius).
- data/ — seed data (JSON): tukang-seed.json (12 sample tukang + plat labels), stores-seed.json (3 sample building-material stores), prices-seed.json (seed material prices + dates), plat-seed.json (kecamatan → plat mapping; plate D first, then K), holidays.json (2026–2027 holiday calendar).
- tests/ — unit + property tests: pricing.test.js, work-class.test.js, leaderboard.test.js, escrow.test.js, ranking.test.js, borongan.test.js. e2e/ — Playwright: core-flow.spec.js. docs/ — video-script.md (Phase 4).
- Rules: one HTML file per main screen. Components are reused, never duplicated. Business logic lives ONLY in lib/ as pure functions so it can be property-tested. No business logic inside page files. The word for the work team is `team` / `TeamMember` — NOT `crew` (Kiro Crew is a Kiro multi-agent orchestration product, not a tukang team).
## Data model (28 entities)
- User (id, phone, name, role, sessionExpiry) — one phone number = one account, two roles.
- TukangProfile (userId, skills[] verified per skill, area, plat, dailyRate, hours, overtimeRate, rating, jobsCompleted, verified, mudikUntil) — reputation separated per role; label "Plat D · Kota Bandung" (Indonesian UI string).
- HomeownerProfile (userId, name, village, district, jobHistory[]).
- Job (id, ownerId, package [Renovasi/Finishing/Perbaikan], type, category, area, rooms, floors, photos[], status) — work class locked after posting; 19 core questions + 4–8 per trade.
- Estimate (jobId, laborCost, materials[], totalHemat, totalStandar, totalPremium, trafficLight) — total = sum of volume × unit price; rate light from the median.
- Material (name, brand, tier, unitPrice, unit, storeId, updatedAt) — prices older than 30 days are marked unverified.
- Booking (id, jobId, tukangId, scope, class, price, tier, schedule, warranty, status) — scope locked at booking; deal price locked.
- Scope (bookingId, tasks[], notIncluded[], materials, team, schedule, price, completionCriteria, warranty, changeRules, approvedBy[]) — 10 parts; approved by BOTH parties BEFORE the deposit (blocking gate).
- SubJob (id, bookingId, trade, price, paySystem [Daily/Borongan], status) — a package is split per trade; funds released per completed sub-job; NOT a "job" for ranking.
- Escrow (bookingId, deposit, released, remaining, status) — balance never negative; state machine §2.9 of Keputusan Final.
- Termin (id, bookingId, stageNo, amount, funded, status) — milestone = stage; fully funded BEFORE it is worked.
- UangMukaBahan (id, terminId, amount, shoppingList, receiptPhoto, autoApprovedAt) — maximum = that stage's material cost; auto-approve 12 hours; receipt within 24 hours.
- TeamMember (orderId, personId, role [tukang/kenek/partner], dailyRate, days, transportFee, subEscrowStatus, checkedIn, checkedOut, confirmedWage) — kenek wage 65–85% of tukang wage; GPS + photo + time check-in per member.
- SubEscrow (teamMemberId, amount, status, releasedAt) — per person; payout direct to each person's account; kenek money never passes through the tukang's hands.
- KenekReceipt (subEscrowId, amount, confirmedBy [automated phone call], confirmedAt) — kenek receipt; the "Upah saya dipotong" button opens a dispute with the receipt as proof.
- KenekPool (kenekId, skills, rating, jobsCompleted, available) — kenek pool with portable reputation.
- Penalty (id, bookingId, personId, type, amount, base [that day's team wage], status) — penalties 2% → 5% → 10%; cap = deposit; force majeure = no penalty/strike.
- Badge (id, tukangId, type [Kompetensi Listrik / Terverifikasi], issuedBy, validUntil) — "Kompetensi Listrik" badge: BNSP/LSP certificate OR training + 3 supervised jobs; maximum 3 years.
- Survey (id, jobId, cost [Rp50.000, proposal], paidAt, result, referred) — MANDATORY for Renovasi; paid first → result → booking.
- Waitlist (kecamatan, category, tukangId, joinedAt, reopenDate, notified) — visible queue + reopen date + notification.
- Payout (id, escrowId, teamMemberId, amount, status, paidAt) — T+1 working day; 10% team-wage retention held until the warranty ends.
- ChangeOrder (id, bookingId, description, photo, price, status, approvedBy[]) — escrow increases BEFORE the extra work; de minimis <Rp50.000 AND <15 minutes; total maximum 50% of the deal price.
- Dispute (id, bookingId, stageId, photos[], reason, status, decidedBy, decidedAt) — objections require a photo + a reason; maximum 2 per stage; mediator decides within ≤3 working days.
- Notification (id, userId, type, title, body, orderId, read) — in-app notifications (demo: local list, no push service).
- Favorite (userId, tukangId) — 1-tap rebook ("Pesan lagi" — Indonesian UI string; English UI: "Book again").
- Chat (bookingId, messages[], phoneHidden) — numbers hidden until the deposit; number filter (simulated in the demo).
- Review (bookingId, reviewerId, rating, text, visible) — double-blind 48 hours, one per job; only from completed and paid orders.
- Store (id, name, distance, lat, lng, prices[]) — nearest offline building-material store.
- State machine (booking): draft → posted → matched → booked → in-progress → done → reviewed. State machine (review): hidden → revealed (one way, cannot go back).
## Escrow state machine (Keputusan Final §2.9 — implement EXACTLY)
- DRAFT → MENUNGGU_DEPOSIT → HELD → IN_PROGRESS → SUBMITTED → RELEASED → PAID. Branches: DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND / RESOLVED_SPLIT; CANCELLED → REFUNDED; EXPIRED (deposit unpaid within 24 hours) → auto-cancelled.
- New borongan status: MATERIAL_ADVANCE (material advance) with transitions request → approve (1 tap / auto-approve 12 hours) → released → receipt verified.
- Unbreakable gates: (1) a transition is allowed ONLY from a listed status — any other transition is rejected by the system; (2) every transition logs who, when, from which status, to which status (audit log); (3) every money movement has an idempotency key; (4) `buyer_price` and `seller_payout` are calculated once at booking and recorded — never recalculated at payout; (5) money transactions are immutable; refunds/clawbacks/chargebacks are NEW rows referring to the old rows; (6) escrow balance changes inside a strict database transaction with row-level lock; (7) the deposit status on the server is the single source of truth — a screenshot never changes the status.
## Plate geography (seed data)
- Kecamatan → plat mapping table in data/plat-seed.json (plate D first, then K). Unit = one plate code (H-01). Expansion order: D → K → F → Z → B (split into 4) → H → AB → T. Seeding per plate (H-02–H-04): core cluster 20–50 tukang, first 2–3 categories; expansion within a plate follows the E-06 trigger; moving plates follows H-04. Label "Plat X · Kabupaten/Kota" (Indonesian UI string) on tukang profiles and job cards. Quota: maximum 10 active tukang per category per kecamatan.
