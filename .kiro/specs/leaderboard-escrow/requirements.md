# Leaderboard, Stage Escrow and Earnings (P9): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
brought this spec in line with it (§2.1, §2.3, §2.4, §2.9, §2.10, A-01..A-07,
C-01, C-06, E-14, E-22, E-25, F-03).

Other sources: the project owner's brief for P9, `.kiro/steering/` (product.md "Money (binding
numbers)", "Penalties, strikes, warranty, guarantee", "Matching and ranking";
structure.md entities Escrow, Termin, Payout, Penalty and the escrow state
machine; tech.md "Ranking (E-11) and leaderboard"; design.md "Penghasilan
calendar", screens 19 Leaderboard and 24 Penghasilan, "DEMO and SIMULASI
markers", "Mobile sizing standard"), STATUS.md, `lib/escrow/`,
`lib/completion.js`, `lib/review.js`, `lib/matching/`, the mockup's screen
"11 · Penghasilan" (`mockup/index.html`) and references 09 / 10.

Notes:
- There is no `AGENTS.md` in the repo; the steering files are the rules.
- The repo is English only. Words in quotes are UI strings and live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- Everything about money is a SIMULATION. No payment, bank or payout call exists.
- Task 0 of this session added "Mobile sizing standard (binding)" to design.md;
  every new screen follows it.
- The mockup has no leaderboard screen. The leaderboard reuses the app's
  existing list, chip and layered-detail patterns.
- There is no `balance` row: unfunded money is never recorded as funded (R2).
  Every order has a stage plan; orders stored by builds before R2 (record v7)
  are not read as orders any more (demo data only).

## User stories
- As a homeowner, I want to fund each stage before it is worked and pay each
  stage only after I see proof and confirm, so my money is never ahead of the work.
- As a tukang, I want to know each stage is funded before I start it.
- As both parties, we want one clear money view: what is held, what is paid,
  what is left, and what is kept for the warranty.
- As a homeowner, I want to compare tukang in my own city and trade, ranked
  fairly from real paid jobs, in words I understand.
- As a new tukang, I want to start at a fair middle score, not at zero.
- As a tukang, I want to see my earnings per day and per job for a month, with
  only real penalties shown as deductions.

## A. Leaderboard (per kabupaten/kota and per skill)
A1. THE SYSTEM SHALL rank tukang only within one kabupaten/kota (the tukang's
    domicile city) AND one skill. THE SYSTEM SHALL NOT offer a national or
    all-cities ranking anywhere. The leaderboard is a SEPARATE screen (E-25):
    the tukang and worker profiles show only the leaderboard badge + the
    review rating, never a rank number or a rank cell.
A2. THE SYSTEM SHALL compute a score 0-100 as the weighted sum of five
    components: quality 30%, punctuality 20%, price/material honesty 20%,
    warranty/disputes 15%, responsiveness 15%. The five weights sum to 1.0.
A3. THE SYSTEM SHALL use only jobs of that tukang in that skill whose
    completion falls in the last 90 days.
A4. THE SYSTEM SHALL count a job only when it is completed AND paid (escrow
    PAID or RETENSI_DITAHAN with a recorded completion). Unpaid, unfinished,
    disputed, cancelled or expired jobs are never an input.
A5. WHEN a tukang has no counted job in the window THEN THE SYSTEM SHALL give
    a score of exactly 50. Each component starts at 50 and moves with counted
    jobs (smoothed towards 50), so a new tukang is never at 0.
A6. WHEN a tukang has never had a completed, paid job THEN THE SYSTEM SHALL
    show the label "Tukang Baru" (EN "New Tukang") with the score 50.
A7. THE SYSTEM SHALL show each component's meaning in plain language in the
    default view. The weights may appear only in the detail layer.
A8. Inputs per counted job: quality = the revealed homeowner stars (P8,
    collusion-capped jobs only), combined as the E-14 Bayesian rating
    (sum of stars + 3.5 x 5) / (reviews + 5) and scaled (rating - 1) / 4; with
    no review the component stays at the start score 50 (E-25); punctuality = finished on or before the
    agreed end day (P8 `onTime`); price/material honesty = the team was paid
    no more than the agreed price plus funded change orders, and no change
    order was left open or unfunded; warranty/disputes = no dispute and no
    warranty claim; responsiveness = how fast the tukang approved the Scope
    (full marks at once, 0 at the 24 h approval deadline).

A9. (Correction round, Keputusan Final v1.1 E-22, binding) THE SYSTEM SHALL rank
    a tukang on a board only when, inside the 90-day window, they have at least 5
    eligible jobs (completed + paid) in that skill from at least 3 DIFFERENT
    homeowners. Jobs of one homeowner-tukang pair beyond the collusion cap (3 per
    pair per 90 days, the review module) count for nothing: not toward the gate
    and not toward any score component.
A10. WHEN a tukang is below the gate THEN THE SYSTEM SHALL leave them off the
    board, and their own standing view (the tukang's Beranda "Peringkatmu" /
    "Your ranking" card; not the profile, E-25) SHALL show the progress in plain
    words, id + en: "Belum masuk papan peringkat — {jobs} dari 5
    pekerjaan selesai, {owners} dari 3 pemilik berbeda." / "Not on the leaderboard
    yet — {jobs} of 5 completed jobs, {owners} of 3 different homeowners." (counts
    after the pair cap). A tukang with zero eligible jobs keeps "Tukang Baru" and
    the score 50 (A5, A6) instead of the progress line.
A11. The seed history SHALL make the top tukang of every seeded city + skill
    board pass the gate.

## B. Escrow stage funding (closes the money flow; Keputusan Final §2.1, §2.3, §2.10)
B1. WHEN an order is booked THE SYSTEM SHALL freeze a stage plan that is never
    re-planned: an order whose address total is held in full (A-02, <= Rp500.000)
    has 1 stage; otherwise 2 stages, or 3 from 3 work days (the count is a
    proposal). Each stage is a termin with its OWN cost composition: each
    person's wage, each person's transport, the Channel B materials and the
    platform fee of that part, with each person's 10% retention. Stage amounts
    sum to the buyer price (deal price + platform fee). "Tawar harga" happens
    before booking (§3.4); nothing after booking re-plans the stages.
B2. THE SYSTEM SHALL fund each stage into escrow BEFORE that stage is worked
    (A-03): the deposit counts TOWARD Stage 1, and the homeowner tops up the
    shortfall so Stage 1 is fully funded BEFORE work starts (§2.10 step 3); a
    deposit larger than Stage 1 carries over to Stage 2 (§2.3 step 2). The
    homeowner may fund several stages at once. A stage cannot be started until
    its funding exists.
B3. WHEN a stage (not the last) is worked THE SYSTEM SHALL release it after the
    tukang records progress proof (at least one time + GPS stamped photo) AND
    either the homeowner confirms ("Cairkan sekarang") or the homeowner stays
    silent for the work class's inspection window (C-01: Light 24 h, Medium 48 h,
    Heavy 72 h, from the proof): then the system auto-releases it at the deadline.
B4. Every stage release pays each person to their OWN sub-escrow row (the
    tukang and each kenek directly; kenek money never passes through the
    tukang, F-03, §2.1 point 3), the Channel B materials to the store, and the
    stage's fee to the platform. The 10% warranty retention of each person's
    wage (C-06) is carved out at EVERY stage release and stays held: the stage
    moves PAID -> RETENSI_DITAHAN (§2.9). The retention is released per person
    when the warranty ends without a claim. The last stage is the handover.
B5. A later stage can start after the previous stage is released (or parked
    in a dispute / direct settlement). A dispute freezes ONLY the disputed
    stage (and in it only the tukang's part: the kenek's share is still paid,
    §3.6); undisputed stages still fund, work and release (§2.4, §3.13).
B6. Every escrow screen SHALL carry "SIMULASI — bukan escrow bank sungguhan"
    (EN "SIMULATION — not a real bank escrow").
B7. Cash SHALL NOT be a main path. It appears only as an exception, behind a
    disclosure, with the full written warning of A-04: "Pembayaran tunai di
    luar escrow tidak dilindungi — bila terjadi sengketa, platform tidak bisa
    membantu menagih." (Indonesian UI string). No cash button moves money.
B8. THE SYSTEM SHALL show the order's money view with: held now, released so
    far, remaining, and the warranty retention as its own line; each stage
    shows its composition.

## C. Ledger (P7 rules, extended)
C1. Stage funding (`stage_fund`), per-person stage release (`stage_release` with
    `to`), the stage fee (`fee`), retention release (`retention_release`) and a
    failed payout coming back (`payout_return`) are ledger movements, each with
    an idempotency key (`<order>:stage:<n>:fund`, `<order>:stage:<n>:release:<person>`,
    `<order>:stage:<n>:fee`, `<order>:stage:<n>:retention:<person>`). Replaying
    a key moves nothing.
C2. THE SYSTEM SHALL never let the escrow balance go negative, and SHALL never
    record unfunded money as funded.
C3. For every sequence of funding, stage releases, change-order top-ups and
    the retention release: released + remaining = what the homeowner pays
    (buyer price + funded change orders with their fee), where remaining = held
    now (retention included) + not yet funded.
C4. Each stage runs the §2.9 escrow state machine itself (escrow isolation per
    stage, §3.14); the order runs it for the whole job.

## D. Earnings (tukang mode, design.md screen 24, mockup "11 · Penghasilan")
D1. THE SYSTEM SHALL show, for one month: the total paid for the month on the
    violet hero card with "days worked" and "jobs" pills; ‹ month › arrows and
    a "Hari ini" chip; a Monday-first 7-column calendar; the list of paid
    jobs; a Total row.
D2. Day types: violet = income day (a paid job day), grey = no job, red =
    penalty day. A day is red ONLY when it has a job AND a real penalty; a
    day without a job is never red. Colour never stands alone: a legend
    names the three types and a penalty day carries an icon and a label.
D3. WHEN a job day is tapped THE SYSTEM SHALL open a bottom sheet for that day:
    each job of the day with its amount, each penalty with its reason and
    amount, and the day's net.
D4. THE SYSTEM SHALL NOT show any platform deduction line (tukang fee is 0%).
    Only real penalties (product.md: late 1-2 h 2%, 2-4 h 5%, > 4 h / no-show
    10% of that day's team wage, halved with 2 h notice) appear as deductions.
D5. Day tiles, job rows, deduction rows and the month total come from one
    list, so they always add up.
D6. Data: the tukang's own paid orders (tukang scope) plus DEMO sample jobs
    for the demo profile (one DEMO badge per screen).

## E. Screens and quality
E1. Routes `#/leaderboard` and `#/earnings` open from the Akun drawer
    (Penghasilan only in tukang mode) and from the Beranda entry cards. The
    tukang and worker profiles show only the leaderboard badge (a label, not a link)
    and the review rating (E-25).
E2. Every new or changed screen renders at 360 / 390 / 412 px with no
    horizontal scroll, every tappable >= 48 x 48, content clear of the nav,
    text growing at 200%, in id + en, light + dark; zero console errors.
E3. All copy exists in both languages; no technical term in default views
    (role-clarity gate RC-1).

## Tests
- Property tests (seeded fast-check-style harness, >= 100 iterations each),
  tagged `// Feature: leaderboard-escrow, Property N: <title>`:
  1. escrow balance never negative;
  2. released + remaining always equals the funded total;
  3. a stage is never released before its funding exists and its proof +
     the homeowner's confirmation or the class inspection window are recorded;
  4. leaderboard inputs never include an unpaid or incomplete job, and a new
     tukang's score is exactly 50 with the "Tukang Baru" label.
- Units: the five weights sum to 1.0; a penalty day is the only red day type.
- Units (E-22): 4 jobs / 3 homeowners -> not ranked; 5 jobs / 2 homeowners -> not
  ranked; 5 jobs / 3 homeowners -> ranked; 6 jobs with 4 from one homeowner ->
  only 3 of that pair count and the gate runs on the capped set; the progress
  text shows the capped counts.
