# Completion, Handover and Double-Blind Review (P8): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5).** The Final wins. Repair R2 (`.kiro/specs/repo-repair-r2/`) superseded here: disputes open only from a SUBMITTED stage (no IN_PROGRESS -> DISPUTED) and freeze only that stage; the 10% retention is carved out at every stage release (PAID -> RETENSI_DITAHAN) and released per person at the warranty end; the warranty is the longer of the class and the category warranty (C-10); the release is per person (F-03); there is no `balance` row.

Sources: the owner brief for P8, `.kiro/steering/` (product.md "Scope of Work
(contract)", "Penalties, strikes, warranty, guarantee", "Matching and ranking";
structure.md entities Review, Dispute, Payout, Notification, the escrow state
machine and "State machine (review): hidden -> revealed"; tech.md "Ranking
(E-11) and leaderboard", "Security and demo honesty"; design.md screens 17
"Complete and handover" and 18 "Double-blind review"), STATUS.md,
`lib/escrow/`, `lib/matching/`, `lib/work-class/`, `lib/order.js`,
`lib/scope.js`, `lib/availability.js`, `pages/booking.js`, `pages/orders.js`.

Notes:
- There is no `AGENTS.md` in the repo; the steering files are the rules.
- The repo is English only. Words in quotes are UI strings and live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- Everything about money is a SIMULATION (SIMULASI on screen). No payment,
  bank, SMS or push call exists. Photos stay on the device.
- The core flow closes here: post -> match -> book -> approve -> deposit ->
  work -> submit -> confirm -> paid -> review both sides -> reveal.
- Correction round (Keputusan Final v1.1 C-01): the inspection + auto-release
  timer is ONE timer per work class, read from the job's locked class (frozen
  on the deal at booking): Light 24 h, Medium 48 h, Heavy 72 h, starting when
  the digital handover is signed (the tukang's signature at submission). The
  first draft's flat 24 h is replaced.
- Gap found: only the deposit is in escrow today (stage funding is a later
  session, STATUS "Next"). So that the team is paid the full deal and the
  warranty hold is exactly 10% of the team wage, the balance not yet in escrow
  is recorded as funded at release (one idempotent ledger row). Recorded as
  "needs approval".

## User stories
- As a tukang, I want to hand over with proof (before/after photos from the
  same angle, the agreed checklist, a note), so "done" is not my word alone.
- As a homeowner, I want to check the same checklist and the photos side by
  side before I confirm, and to raise a dispute instead of confirming when
  the work does not match the Scope.
- As a tukang, I want to be paid even if the homeowner goes silent after the
  handover.
- As both parties, we want honest reviews that the other side cannot react to
  before writing their own.
- As the platform, we want reviews only from real, paid jobs, and no rating
  farming between the same homeowner and tukang.

## A. Before photos (start of work)
A1. WHEN the tukang starts work (escrow HELD -> IN_PROGRESS) THE SYSTEM SHALL
    record at least one "before" photo of the work area, each stamped with the
    time and a GPS position (demo values, labelled as demo). The photo of the
    published job, when there is one, is the first before photo.
A2. IF no before photo is given THEN THE SYSTEM SHALL refuse to start the work.

## B. Completion submission (tukang)
B1. THE SYSTEM SHALL show the completion screen with one pair per before
    photo: the before photo and the after photo side by side, with the
    instruction to take the after photo from the same spot and angle.
B2. THE SYSTEM SHALL build the result checklist per category (trade of the
    order) from the Scope's completion criteria (Scope part 8): the trade
    items plus the common items (every Scope task done, site cleaned, nothing
    outside the work area damaged). Orders booked before P8 derive the same
    list from their skill.
B3. WHEN the tukang submits THE SYSTEM SHALL require: one after photo for every
    before photo, each confirmed as taken from the same angle and stamped with
    time and GPS; every checklist item ticked; a note (1-500 characters).
    Anything missing refuses the submission with a reason and changes nothing.
B4. WHEN the submission is accepted THE SYSTEM SHALL move the escrow
    IN_PROGRESS -> SUBMITTED (audit entry by the tukang), record the tukang's
    handover signature (name + time), start the auto-release timer of the work class (Light 24 h, Medium
    48 h, Heavy 72 h) and
    notify the homeowner (in-app notification + a system line in the chat).

## C. Homeowner confirmation and digital handover
C1. THE SYSTEM SHALL show the homeowner the same checklist (unticked) and every
    before/after pair side by side, plus the tukang's note and the time left
    before the auto-release.
C2. WHEN the homeowner confirms THE SYSTEM SHALL require every checklist item
    ticked by the homeowner and record the homeowner's handover signature
    (name + time). "Done" = checklist complete + same-angle photos + homeowner
    confirmation + digital handover signed by both (names + times stored on
    the order).
C3. WHEN the homeowner confirms THE SYSTEM SHALL move the escrow SUBMITTED ->
    RELEASED (by the homeowner) -> PAID (by the system) and release the held
    money to the team EXCEPT the warranty retention.
C4. THE SYSTEM SHALL hold a warranty retention of exactly 10% of the team wage
    (rounded to the rupiah) for the warranty period of the work class (Light
    7 days, Medium 30, Heavy 30) from completion. WHEN the period ends without
    a claim THE SYSTEM SHALL release the retention to the team automatically
    (its own idempotent ledger row). The held amount and the release date are
    shown to both parties (homeowner and tukang views).
C5. The team wage is the labour part of the deal frozen at booking (AHSP
    labour, demo wage or day rate x days), never above the deal price; after
    an accepted "Tawar harga" offer it scales with the price.

## D. Auto-release (homeowner silent)
D1. WHEN the inspection window of the work class (Light 24 h, Medium 48 h,
    Heavy 72 h) passes after the submission without a homeowner confirmation
    or a dispute THE SYSTEM SHALL release the escrow automatically (SUBMITTED
    -> RELEASED -> PAID, by the system, at the deadline), with the same
    retention, and the job counts as completed. The handover record shows the
    system release instead of the homeowner's signature.
D2. THE SYSTEM SHALL never reach RELEASED or PAID before the homeowner's
    confirmation or the class deadline.
D3. The review window (E) applies to an auto-released job too.

## E. Disputes (entry only)
E1. WHILE the work is in progress or submitted and not yet confirmed THE SYSTEM
    SHALL let either party raise a dispute from the completion screen with a
    reason (from a list) and at least one photo (time + GPS stamped).
E2. WHEN a dispute is raised THE SYSTEM SHALL move the escrow to DISPUTED with
    an audit entry (who, when, from, to, reason "dispute") and freeze release:
    no confirmation, no auto-release, no money movement.
E3. Resolution screens (RESOLVED_*) are out of scope.

## F. Reviews (double-blind)
F1. THE SYSTEM SHALL accept reviews ONLY for an order that is completed and paid
    (escrow PAID with a completion record). Any other order refuses a review.
F2. The homeowner reviews the tukang: 1-5 stars (whole numbers) + text (0-500
    characters).
F3. The tukang reviews the homeowner with "Penilaian Pemilik" (English UI
    "Homeowner assessment"): NO stars and NO average. It holds automatic facts
    (deposit paid on time; the job stayed within the Scope plus funded change
    orders; suguhan (meals) as written in the order), 2 yes/no questions
    (site ready on time; would work for this homeowner again) and free text of
    at most 140 characters, moderated (phone numbers and links masked,
    off-app words flagged).
F4. THE SYSTEM SHALL keep BOTH reviews hidden from the other party until both
    are submitted or 48 hours pass from completion, then reveal both at the
    same moment. After 48 hours no new review is accepted.
F5. Visibility is one way: hidden -> revealed, never back. Each party submits
    once; a submitted review is never edited.

## G. Rating and leaderboard inputs
G1. THE SYSTEM SHALL feed revealed tukang reviews into the P6 Bayesian rating
    ((sum of stars + 3.5 x 5) / (reviews + 5)) on top of the seed reviews.
G2. Collusion cap: of the jobs between the same homeowner-tukang pair, at most
    3 within any 90-day window count toward the rating; a 4th job of the pair
    within 90 days never changes the rating.
G3. Completing a job returns the tukang to Tersedia (JK-04) and frees the
    calendar lock.
G4. THE SYSTEM SHALL compute leaderboard inputs for P9 from completed, paid
    orders in a 90-day window: completed jobs (per order), on-time jobs
    (submitted on or before the last scheduled day), quality (capped star sum
    and count) and disputes.

## H. Screens and copy
H1. Two new screens: "Selesai & serah terima" (`#/complete/<id>`) and
    "Ulasan" (`#/review/<id>`), both reachable from the order screen and
    Pesanan, both at 390px, in id and en, light and dark, with SIMULASI labels
    and one filled button.
H2. The other party's actions (tukang side on the homeowner's phone and the
    other way round) are SIMULASI buttons, as in P7.

## Acceptance (tests)
- Property 1: review visibility never reverses (hidden -> revealed only).
- Property 2: no review without a completed, paid order.
- Property 3: the 4th job between the same pair within 90 days never changes
  the rating.
- Property 4: the escrow never reaches PAID before the homeowner's
  confirmation or the class auto-release (24/48/72 h), and the warranty hold is always
  exactly 10% of the team wage.
- Units: handover record contents; Penilaian Pemilik has no star field; a
  dispute freezes release.
- Property tests use the repo's seeded fast-check-style harness, at least 100
  iterations each (200 used), tagged
  `// Feature: completion-review, Property N: <title>`.
