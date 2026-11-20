# Booking, Chat BETA, Scope Gate and Escrow Simulation (P7): Requirements (Feature Spec, Requirements-First)

Sources: the owner brief for P7, `.kiro/steering/` (product.md "Money", "Scope of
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
- Conflict found: product.md says the late-cancellation money goes 100% to the
  team; the P7 brief (Keputusan Final) says platform 10% of the forfeited money,
  capped at Rp50.000, and 90% to the team. The P7 brief wins (newer, explicit);
  the timing bands (48 h / 24 h) come from product.md. Recorded in STATUS.md.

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
    the deal price (buyer price and seller payout, calculated once), the
    materials tier, the team, the schedule (start date, days, start time,
    arrival window), the warranty and the cancellation rules.
A2. THE SYSTEM SHALL compute the deal price once at booking: for a booking
    from a published job, the job's estimate total for its pay system and tier
    (AHSP when mapped, else the demo estimate); for a direct booking from Cari,
    the tukang's day rate x days. The seller payout equals the deal price
    (tukang fee 0%).
A3. THE SYSTEM SHALL never change the deal price from a chat message. The deal
    price changes only through (a) a formal "Tawar harga" (English UI "Make an
    offer") price offer accepted by the other party before the deposit, or
    (b) an approved change order after the deposit.
A4. WHEN a "Tawar harga" offer is accepted THE SYSTEM SHALL set the new deal
    price, regenerate the price part of the Scope, clear both scope approvals
    (the changed scope must be approved again) and release the tukang's
    calendar lock until the tukang approves again. Approval deadlines stay the
    ones set at booking.
A5. THE SYSTEM SHALL refuse a "Tawar harga" offer below 70% or above 200% of the
    price set at booking (rate light: red is rejected, premium max 200%), an
    offer while another offer is open, and any offer once the deposit is paid.

## B. Scope of Work (10 parts)
B1. THE SYSTEM SHALL generate the Scope of Work automatically from the posting
    answers and the estimate (AHSP or demo), in these 10 parts:
    (1) header: parties (homeowner, head tukang) and the date of the scope;
    (2) task list; (3) "NOT included" list; (4) materials (with tier, quantity
    when known, who buys); (5) team (size, roles); (6) schedule; (7) price
    (deal price, pay system, deposit, what is locked); (8) completion criteria
    (checklist, same-angle photos, owner confirmation, digital handover,
    inspection window per class); (9) warranty (days per class, Jaminan
    MyTukang); (10) change rules (change order, de minimis, 50% cap, chat
    agreements do not count).
B2. A direct booking (no published job) SHALL still get all 10 parts, built
    from the skill, the date and the day rate (materials: bought by the
    homeowner unless agreed in a change order).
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

## D. Deposit
D1. Deposit = 40% of the deal total, at least Rp150.000 and at most
    Rp1.500.000. WHEN the deal total is at most Rp500.000 the deposit is the
    whole total (full escrow, 1 stage). The deposit is never above the total.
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

## E. Escrow state machine (`lib/escrow/`, simulation)
E1. States: DRAFT, MENUNGGU_DEPOSIT, HELD, IN_PROGRESS, SUBMITTED, RELEASED,
    PAID, DISPUTED, RESOLVED_RELEASE, RESOLVED_REFUND, RESOLVED_SPLIT,
    CANCELLED, REFUNDED, EXPIRED.
E2. Allowed edges ONLY: DRAFT -> MENUNGGU_DEPOSIT | CANCELLED;
    MENUNGGU_DEPOSIT -> HELD | CANCELLED | EXPIRED; HELD -> IN_PROGRESS |
    CANCELLED; IN_PROGRESS -> SUBMITTED | DISPUTED; SUBMITTED -> RELEASED |
    DISPUTED; RELEASED -> PAID; DISPUTED -> RESOLVED_RELEASE | RESOLVED_REFUND
    | RESOLVED_SPLIT; CANCELLED -> REFUNDED. Every other transition SHALL be
    rejected and leave the escrow unchanged.
E3. Every transition SHALL append an audit entry { by, at, from, to } (and an
    optional reason) to the order. Entries are never edited or removed.
E4. Every money movement SHALL carry an idempotency key. Replaying a key SHALL
    return the escrow unchanged (no second movement). Movements are append-only
    rows; a refund is a new row.
E5. The held balance SHALL never go negative; a movement that would make it
    negative is rejected.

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
    "rekening"; a flagged message shows the warning that deals outside the app
    lose escrow and warranty protection.
F4. The Chat tab badge SHALL count unread messages from the other party.
F5. The demo SHALL simulate the tukang side with a SIMULASI reply button (the
    tukang reads my messages and replies with a fixed demo line).

## G. Change orders
G1. A change order has no effect (price, escrow, scope) until both parties
    approve it.
G2. WHEN a change order is approved by both THE SYSTEM SHALL require the escrow
    top-up of its full price BEFORE the extra work starts (status "approved,
    waiting for top-up" -> "funded"). Only funded change orders count in the
    deal total.
G3. De minimis: WHEN a change is below Rp50.000 AND below 15 minutes the tukang
    notes it and the homeowner approves with 1 tap (approval and top-up in one
    step); no full procedure.
G4. THE SYSTEM SHALL refuse a change order WHEN the sum of all open and
    approved change orders would exceed 50% of the deal price set at booking.
G5. Change orders are possible only after the deposit (HELD or IN_PROGRESS).

## H. Cancellation (Keputusan Final)
H1. WHEN the homeowner cancels before the deposit THE SYSTEM SHALL cancel for
    free (no money moves) and release the calendar lock.
H2. WHEN the homeowner cancels after the deposit and before the work starts
    THE SYSTEM SHALL compute the forfeited money from the time before the
    start: more than 48 hours = 0; 24 to 48 hours = 50% of one day's team wage,
    at most Rp100.000; under 24 hours = one day's team wage, at most
    Rp200.000; never above the money held. Of the forfeited money the platform
    gets 10%, at most Rp50.000; the rest (90% or more) goes to the team. The
    rest of the held money is refunded to the homeowner (CANCELLED ->
    REFUNDED), each movement with its own idempotency key.
H3. THE SYSTEM SHALL show these rules in the Scope and on the confirmation
    before booking.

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
P4. Change orders never take the deal total above the booked price + 50%.
P5. Phone numbers never render in the chat before the deposit.
