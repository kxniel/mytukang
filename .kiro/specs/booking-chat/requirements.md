# Booking, Chat BETA, Scope Gate and Escrow Simulation (P7): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
brought this spec in line with it: platform fee (A-05..A-07), deposit (A-01,
A-02, BH-03, E-21), §2.9 states, cancellation (B-10..B-15, A-19), Scope (§3.1),
change orders (§2.8, D-11, D-12), anti-bypass (§3.7) and offers (§3.4, G-04).

Other sources: the project owner's brief for P7, `.kiro/steering/` (product.md "Money", "Scope of
Work (contract)", "Penalties, strikes, warranty, guarantee"; structure.md
"Escrow state machine", entities Booking, Scope, Escrow, ChangeOrder, Chat;
tech.md "Security and demo honesty"; design.md "DEMO and SIMULASI markers",
"Sticky action bar"), STATUS.md, `lib/pricing/`, `lib/work-class/`,
`lib/matching/`, `lib/availability.js`, `lib/booking.js`, `pages/post.js`,
`pages/posted.js`, `pages/book.js`, `pages/orders.js`, `pages/chat.js`.

Notes:
- There is no `AGENTS.md` in the repo; the steering files are the rules.
- The repo is English only. Words in quotes are UI strings and live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- This session closes the core flow: post -> match -> book -> approve (both
  parties) -> deposit -> chat. Start work, handover and release stay the
  existing SIMULASI steps; review is a later session.
- Everything about money is a SIMULATION. No payment, bank or SMS call exists.
- Keputusan Final v1.1 A-19 / B-12 / B-13: every homeowner-cancellation tier
  (24-48 h too) splits the forfeit 90% to the team / 10% platform levy (at most
  Rp50.000 per incident). Exactly 24 hours is the < 24 hours tier (B-14).

## User stories
- As a homeowner, I want the deal (scope, price, team, schedule, warranty,
  cancellation rules) written down and locked when I book, so nobody can change
  it later by saying "we agreed in chat".
- As a homeowner, I want to understand the Scope of Work before I pay, and to
  ask a human if I do not.
- As a tukang, I want to approve the scope before the homeowner pays, so I am
  never bound to work I did not accept, and my calendar is held once I accept.
- As both parties, we want the deposit held by a neutral escrow (simulated),
  with every status change and every money movement written down.
- As both parties, we want to chat inside the app, with phone numbers hidden
  until the deposit, and a clear warning when someone tries to move the deal
  outside the app.
- As both parties, we want extra work handled with a formal change order that
  is funded before the extra work starts.

## A. Booking locks the deal (EARS)
A1. WHEN the homeowner confirms a booking ("Ya, pesan") THE SYSTEM SHALL
    create one order that records, frozen: the Scope of Work, the work class,
    the money (buyer_price and seller_payout, calculated ONCE and never
    recalculated, Final §2.1 point 4), the materials tier and channel, the team
    (one record per person), the schedule (start date, days, start time,
    arrival window), the warranty and the cancellation rules.
A2. THE SYSTEM SHALL compute the money once at booking. Deal price (=
    seller_payout; the tukang pays 0%) = team wages (tukang + kenek, per person)
    + transport + materials passing through escrow (Channel B; Channel A
    materials are bought by the homeowner outside escrow, BH-02). For a booking
    from a published job the wages come from its AHSP estimate; a job without
    an AHSP basis CANNOT be booked (DB-01: no demo fallback; it shows "price not
    yet verified"). For a direct booking from Cari: the tukang's day rate x days.
    Platform fee = 10% of the total team wage, at most Rp500.000 per order, 0%
    on a new homeowner's first job (A-05, A-06, A-07). buyer_price = deal price
    + platform fee. The booking screen shows the real fee amount.
A3. THE SYSTEM SHALL never change the money from a chat message, and nothing
    after booking re-plans the price or the stages. The rate locks when the
    tukang is chosen and the borongan deal price locks at booking (§3.4, G-04).
    Extra work changes the total only through an approved, funded change order.
A4. "Tawar harga" (English UI "Make an offer") happens on the booking screen
    BEFORE booking: the homeowner proposes a team wage; the booking is made at
    that wage and the tukang accepts it by approving the Scope (or lets the
    approval deadline lapse).
A5. THE SYSTEM SHALL refuse any agreement below 70% of the MEDIAN team wage
    (Red is rejected even if both parties agree) and above 200% of the median
    (D-01..D-04): an offer outside the bounds, or a day rate in the Red band,
    cannot be booked.

## B. Scope of Work (11 parts, Final §3.1)
B1. THE SYSTEM SHALL generate the Scope of Work automatically from the posting
    answers and the AHSP estimate, with a header (parties and the date) and the
    11 parts of §3.1: (1) task list; (2) "NOT included" list; (3) materials
    (tier, quantity, channel: who buys); (4) team (size, roles; each person is
    paid directly); (5) schedule; (6) price (deal price, platform fee, total,
    deposit, what is locked); (7) completion criteria (checklist, same-angle
    photos, owner confirmation, digital handover, inspection window per class);
    (8) warranty (the longer of the class and the category warranty, C-10;
    Jaminan MyTukang); (9) change rules (system-priced change order, de minimis,
    50% cap, safety change order, chat agreements do not count) with the
    cancellation rules; (10) daily schedule (working days, hours, break);
    (11) safety (PPE, ladder/scaffolding, risks, MCB off for electricity).
B2. A direct booking (no published job) SHALL still get all 11 parts, built
    from the skill, the date and the day rate.
B3. THE SYSTEM SHALL store the Scope as data (i18n keys and values), so it shows
    fully in the current language, and never as text in one language.
B4. THE SYSTEM SHALL show the same Scope on the booking confirmation, in
    Pesanan (expandable per order) and pinned above the chat thread.

## C. Dual-approval gate (blocking)
C1. THE SYSTEM SHALL keep the deposit button DISABLED until BOTH the tukang and
    the homeowner have approved the current Scope.
C2. The tukang approves within 24 hours of the booking; the homeowner within
    48 hours. In the demo both approvals are buttons on the order screen, the
    tukang's labelled "SIMULASI".
C3. BEFORE the homeowner can approve THE SYSTEM SHALL ask 3 understanding
    questions generated from the Scope (the deal price; whether a NOT-included
    item is included; what is needed for extra work). The approve button
    works only when all 3 are answered correctly; a wrong answer shows the
    right part of the Scope.
C4. THE SYSTEM SHALL offer a "Minta dijelaskan manusia" (English UI "Ask a
    human to explain") button (demo action: records the request and shows that
    a staff member would call, SIMULASI). It does not approve anything.
C5. WHEN the tukang approves THE SYSTEM SHALL set the tukang's calendar lock for
    every job day (P6 `lockedOn`), and SHALL refuse the approval WHEN another
    locked booking or a seeded calendar entry covers one of those days
    (double-booking prevention).
C6. WHEN an approval deadline passes without that approval THE SYSTEM SHALL
    auto-cancel the order (actor: system), release the calendar lock, and move
    no money (nothing was paid).

## D. Deposit (A-01, A-02, BH-03, E-21)
D1. Deposit base = team wages + materials passing through escrow (the platform
    fee, transport and Channel A materials are NOT in it). Deposit = 40% of the
    base, at most Rp1.500.000, with NO minimum. WHEN the total of the active
    jobs at the same address is at most Rp500.000 the whole buyer price goes
    into escrow up front (1 stage). Active jobs at the same address are summed
    for the threshold and the Rp1.500.000 cap (E-21); completed + paid jobs are
    not. The deposit counts toward Stage 1; the shortfall is topped up before
    work starts.
D2. THE SYSTEM SHALL take the deposit on the escrow screen, labelled
    "SIMULASI — bukan escrow bank sungguhan" (English UI "SIMULATION — not a
    real bank escrow"), showing the escrow status, the amount held, the
    remaining amount and the audit log.
D3. WHEN both approvals exist THE SYSTEM SHALL start a 24-hour deposit window;
    WHEN it passes unpaid THE SYSTEM SHALL move the escrow to EXPIRED, cancel
    the order and release the calendar lock.
D4. WHEN the deposit is recorded THE SYSTEM SHALL show the tukang as Bekerja
    (Working) on the job's start date (JK-04), without any manual step, and
    the phone number in the chat.

## E. Escrow state machine (`lib/escrow/`, simulation; Final §2.9)
E1. States: DRAFT, MENUNGGU_DEPOSIT, HELD, IN_PROGRESS, SUBMITTED, RELEASED,
    PAID, RETENSI_DITAHAN, NEGOSIASI, DISPUTED, RESOLVED_RELEASE,
    RESOLVED_REFUND, RESOLVED_SPLIT, LINGKUP_TIDAK_DAPAT_DILAKSANAKAN,
    CANCELLED, REFUNDED, EXPIRED.
E2. Allowed edges ONLY (§2.9 table): DRAFT -> MENUNGGU_DEPOSIT | CANCELLED;
    MENUNGGU_DEPOSIT -> HELD | CANCELLED | EXPIRED; HELD -> IN_PROGRESS |
    CANCELLED; IN_PROGRESS -> SUBMITTED | LINGKUP_TIDAK_DAPAT_DILAKSANAKAN;
    SUBMITTED -> RELEASED | DISPUTED | NEGOSIASI; NEGOSIASI -> SUBMITTED |
    DISPUTED; RELEASED -> PAID | HELD (payout failure, F-18); PAID ->
    RETENSI_DITAHAN; RETENSI_DITAHAN -> RELEASED; DISPUTED -> RESOLVED_RELEASE
    | RESOLVED_REFUND | RESOLVED_SPLIT; LINGKUP_TIDAK_DAPAT_DILAKSANAKAN ->
    REFUNDED; CANCELLED -> REFUNDED. There is no IN_PROGRESS -> DISPUTED:
    disputes open from SUBMITTED. Every other transition SHALL be rejected and
    leave the escrow unchanged. The same machine runs per stage.
E3. Every transition SHALL append an audit entry { by, at, from, to } (and an
    optional reason) to the order. Entries are never edited or removed.
E4. Every money movement SHALL carry an idempotency key. Replaying a key SHALL
    return the escrow unchanged (no second movement). Movements are append-only
    rows, per person where money goes to the team; a refund is a new row.
E5. The held balance SHALL never go negative; a movement that would make it
    negative is rejected. Unfunded money is never recorded as funded.
E6. A dispute freezes ONLY the disputed stage; undisputed stages still release
    (§2.4, §3.13). Direct settlement (NEGOSIASI) pauses the inspection timer
    for up to 7 calendar days, then goes to mediation.

## F. Chat BETA
F1. THE SYSTEM SHALL keep one thread per booking, labelled "BETA", with text and
    photo messages (photo shrunk on the device) and a read status on my
    messages ("Terkirim" / "Dibaca"; English UI "Sent" / "Read").
F2. THE SYSTEM SHALL hide phone numbers until the deposit is recorded: the
    tukang's number is not shown, and any phone number inside a message is
    masked when rendered.
F3. The chat filter (shown as SIMULASI) SHALL flag Indonesian phone numbers
    written in digits (08..., 628..., +62 8..., 8..., with spaces, dots or
    dashes) and spelled out in words (Indonesian and English digit words, also
    mixed with digits), and the keywords "WA", "WhatsApp", "transfer",
    "rekening"; a flagged message shows "Pesan ini mengandung nomor kontak.
    Koordinasi tetap di aplikasi agar pekerjaan Anda terlindungi." (Indonesian
    UI string, §3.7).
F3a. The booking and chat screens SHALL show the fixed §3.7 warning: "Pekerjaan
    yang dibayar di luar aplikasi tidak dilindungi escrow, tidak bergaransi,
    tidak bisa dimediasi, dan tidak menambah rating Anda." (Indonesian UI string).
F4. The Chat tab badge SHALL count unread messages from the other party.
F5. The demo SHALL simulate the tukang side with a SIMULASI reply button (the
    tukang reads my messages and replies with a fixed demo line).

## G. Change orders (§2.8, D-09..D-12, G-13)
G1. A change order has no effect (price, escrow, scope) until both parties
    approve it, and every change-order record carries at least one photo.
G2. The price of a change order is calculated by the system from the AHSP
    basis (item + volume, at the rates locked on the deal) or extra team days x
    the locked day wages; it is never typed. Unverified prices are labelled
    "belum terverifikasi". Funding tops up price + the platform fee on its wage
    part (10%, sharing the order's Rp500.000 cap) BEFORE the extra work starts.
G3. De minimis: WHEN a change is below Rp50.000 AND below 15 minutes the tukang
    notes it and the homeowner approves with 1 tap (approval and top-up in one
    step); no full procedure.
G4. THE SYSTEM SHALL refuse a change order WHEN the sum of all open and
    approved change orders would exceed 50% of the deal price set at booking.
G5. Change orders are possible only after the deposit (HELD or IN_PROGRESS).
G6. Safety change order (D-12): a separate type; work pauses up to 72 hours
    without penalty.
G7. WHEN a change order is rejected and the original scope cannot be carried
    out THE SYSTEM SHALL stop pro rata (IN_PROGRESS ->
    LINGKUP_TIDAK_DAPAT_DILAKSANAKAN -> REFUNDED) without strike or penalty.

## H. Cancellation (B-10..B-15, A-19)
H1. WHEN the homeowner cancels before the deposit THE SYSTEM SHALL cancel for
    free (no money moves) and release the calendar lock.
H2. WHEN the homeowner cancels after the deposit and before the work starts
    THE SYSTEM SHALL compute the forfeit from the time before the start: more
    than 48 hours = 0; more than 24 up to and including 48 hours = 50% of one
    day's team wage, at most Rp100.000; 24 hours or less (exactly 24 hours is
    here) = one day's team wage, at most Rp200.000; never above the money held.
    At EVERY tier the platform levy is 10%, at most Rp50.000 per incident; the
    rest goes to the team, split proportionally between the tukang and each
    kenek. The rest of the held money (the platform fee included) is refunded
    (CANCELLED -> REFUNDED), each movement with its own idempotency key.
H2a. WHEN the tukang cancels unilaterally (after approving the Scope) THE
    SYSTEM SHALL refund the homeowner in full and record 1 strike for the
    tukang (B-10), with no money penalty.
H3. THE SYSTEM SHALL show these rules in the Scope and on the confirmation
    before booking. There is only one money model (the order); the earlier
    100%-held / 24 h full-refund quote model is retired.

## I. Screens and quality
I1. Routes: booking confirmation `#/book/<tukang>` (existing), order and scope
    gate `#/booking/<order>`, escrow `#/escrow/<order>`, chat thread
    `#/chat/<order>`. Pesanan lists orders with their escrow status and Scope.
I2. Every screen in id and en with the same keys; no Indonesian in English
    mode; at most one filled button per screen; one SIMULASI label on every
    simulation; 390px without horizontal scroll; zero console errors.

## Correctness properties (tests, min 100 iterations each)
P1. The deposit is never payable (and the button never enabled) before both
    approvals of the current Scope.
P2. No transition outside the allowed edges is ever accepted; every audit entry
    is an allowed edge with who and when.
P3. Replaying an idempotency key never moves money twice.
P4. Change orders never take the deal price above the booked price + 50%; every
    funded change order is in escrow with its fee.
P5. Phone numbers never render in the chat before the deposit.
