# Booking, Chat BETA, Scope Gate and Escrow Simulation (P7): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5).** The Final wins over this design. Repair R2 superseded: `makeOffer` / `answerOffer` and `offers` (offers are made before booking, `pages/book.js`); the deposit minimum (none now); the deal money (`money = { buyerPrice, sellerPayout, fee }`, per-person `deal.persons`, `deal.fee`, `deal.depositBase`); the 10-part Scope (now header + 11 parts); the mid-band 100%-to-team split (90/10 at every tier); the 14 states (now 17, §2.9). See `.kiro/specs/repo-repair-r2/design.md`.


## Overview
Booking turns into an **order**: one record in the existing `mytukang:bookings`
list that carries the frozen deal, the Scope of Work, the two approvals and
their deadlines, the escrow (state machine + append-only ledger + audit log),
"Tawar harga" offers and change orders. All rules are pure functions in `lib/`;
pages only call them and render. Chat messages live in `mytukang:chats`.

```
lib/pricing (estimate)  lib/work-class (class)  lib/posting (job answers)
            \                  |                   /
             lib/scope.js  (10-part Scope as data + 3 understanding questions)
                               |
lib/escrow/  states.js (edges, transition + audit)   ledger.js (idempotent moves)
             deposit.js (40% / min / max / full)      cancel.js (Keputusan Final split)
                               |
lib/change-order.js (cap 50%, de minimis, fund before work)
                               |
lib/order.js  pure: createOrder, approveTukang, approveOwner, sweep (deadlines),
              payDeposit, makeOffer, answerOffer, startOrder, submitOrder,
              releaseOrder, cancelOrder, CO wrappers; storage wrappers below
                               |
lib/chat/filter.js (phones in digits + words, keywords, mask)   lib/chat.js (storage)
                               |
pages/book.js (confirm + Scope preview)  pages/booking.js (order: Scope, gate, COs, cancel)
pages/escrow.js (SIMULASI escrow)        pages/chat.js (list + thread BETA)
pages/orders.js (Pesanan: orders with state + Scope)   components/scope-card.js
```

## Order record (stored in `mytukang:bookings`)
The P6 booking fields stay (so matching, availability and Pesanan keep
working): `id, tukangId, postId?, skill, date, start, days, rate, total,
status, createdAt`. New fields (`v: 7` marks an order):
- `lock`: calendar lock flag. `false` at booking, `true` after the tukang's
  approval, `false` again on cancel / expiry / an accepted offer. Older records
  without the field keep the P6 behaviour (locked while active).
- `deal`: `{ base, price, pay, tier, cls, source, team: { size, tukang, kenek },
  dayWage, window, warrantyDays, inspectionHours, frozenAt }` (base = price at
  booking; price = after an accepted offer; never touched by chat).
- `money`: `{ buyerPrice, sellerPayout }`, computed with the deal (tukang fee 0%).
- `scope`: the Scope data (below).
- `approvals`: `{ tukang: null | { at }, owner: null | { at } }`.
- `due`: `{ tukang: createdAt + 24 h, owner: createdAt + 48 h, deposit: null | ms }`.
- `escrow`: `{ state, deposit, full, held, ledger: [], log: [] }`.
- `offers`: `[{ id, by, amount, at, status: open | accepted | declined }]`.
- `changeOrders`: `[{ id, description, price, minutes, deMinimis, status, approvals, at }]`.
- `help`: `null | { at }` ("Minta dijelaskan manusia").

`status` is derived from the escrow state so P6 code keeps reading it:
DRAFT / MENUNGGU_DEPOSIT / HELD -> `active`; IN_PROGRESS -> `in_progress`;
SUBMITTED / RELEASED / PAID / RESOLVED_* -> `done`; DISPUTED -> `disputed`;
CANCELLED / REFUNDED / EXPIRED -> `cancelled`.

## Escrow (`lib/escrow/`)
- `states.js`: `STATES`, `EDGES` exactly as requirement E2, `canMove(from, to)`,
  `transition(escrow, to, { by, at, reason })` -> `{ ok, escrow, error }`.
  Refused moves return the same escrow object. Each accepted move appends
  `{ by, at, from, to, reason? }` to `escrow.log`.
- `ledger.js`: `MOVES = { deposit: +1, topup: +1, release: -1, refund: -1,
  forfeit_team: -1, forfeit_platform: -1 }`. `applyMove(escrow, { key, kind,
  amount, at })` -> `{ ok, escrow, replay }`: a known key returns the escrow
  unchanged with `replay: true`; a move that would make `held` negative, a
  non-positive or non-integer amount, or an unknown kind is refused.
  `heldOf(ledger)` recomputes the balance from the rows (the test oracle).
- `deposit.js`: `depositFor(total)` -> `{ deposit, full }` (D1).
- `cancel.js`: `cancelSplit({ held, dayWage, hoursBefore })` -> `{ band, forfeit,
  platform, team, refund }` (H2). Bands: `free` (> 48 h), `mid` (24-48 h),
  `late` (< 24 h).
- Keys: `<order>:deposit`, `<order>:topup:<co>`, `<order>:release`,
  `<order>:refund`, `<order>:forfeit:team`, `<order>:forfeit:platform`.

## Scope (`lib/scope.js`)
`buildScope({ id, now, owner, tukang, skill, date, days, start, deal, post, job })`
returns data only:
`{ header: { owner, tukang, date, orderId }, tasks: [{ k, v }], notIncluded: [k],
materials: { buyer, tier, items: [{ ahsp | price | item, n, unit, tier }] },
team, schedule: { date, end, days, start, window }, price: { total, pay, tier,
deposit, full, source }, completion: { items, inspectionHours }, warranty: { days,
cls }, changeRules: { capPct, deMinimisRupiah, deMinimisMinutes }, cancel: {...} }`.
Tasks: the main job line (job, type, size, room, floor), one line per AHSP item
(code, volume, unit), the condition line when there is a known condition,
protect + clean up. Direct booking: one day-work line. NOT included: structure,
electrical, plumbing, other rooms, moving heavy furniture, materials not on the
list, debris hauling (except the debris job). `quizFor(scope)` returns the 3
questions; `quizPassed(scope, answers)` is true only when all 3 are right.
`withPrice(scope, deal)` regenerates the price part after an accepted offer.

## Change orders (`lib/change-order.js`)
`capOf(deal) = floor(deal.price x 50%)`; `committed(order)` = sum of prices of
change orders not rejected. `propose` refuses when state is not HELD /
IN_PROGRESS, the price is not a positive integer, or committed + price > cap.
De minimis (price < 50.000 AND minutes < 15): status `noted`; the owner's single
tap approves and tops up in one call. Otherwise: proposer's approval is
implicit; the other party approves -> `approved` (waiting for top-up);
`fund` adds a `topup` move (idempotent) -> `funded`. `total = deal.price + sum of
funded`. Only funded change orders change the total.

## Chat filter (`lib/chat/filter.js`)
Tokenise the text into digit characters and digit words (Indonesian: nol,
kosong, satu, dua, tiga, empat, lima, enam, tujuh, delapan, sembilan; English:
zero, one ... nine), joined by separators (spaces, `.`, `-`, `_`, `/`, `(`, `)`,
`+`, `,`). A run is a phone number when its digits, normalised (`62...` ->
`0...`, `8...` -> `08...`), start with `0` and have 9-13 digits. `scan(text)`
-> `{ phones: [{ start, end }], keywords: [...], flagged }`; `maskPhones(text,
mask)` replaces each phone span. Keywords (whole word, any case): WA, W.A,
WhatsApp, watsap, wasap, transfer, transferan, rekening, norek. Rendering
(`components/chat-message.js`) masks phones before the deposit and always
escapes HTML.

## Calendar and availability (P6 integration)
- `lib/matching/calendar.js` `lockedOn`: an `active` booking locks only when
  `lock !== false` (orders lock after the tukang's approval).
- `availabilityOn` / `lib/availability.js`: a booking whose escrow is HELD and
  covers the day counts as Working on that day when it is today (D4).
- `approveTukang` gets `conflict` from the storage wrapper: another locked
  booking or a seeded calendar entry on a job day (C5).

## Deadlines
`sweep(order, now)` is pure: DRAFT with a missed approval -> CANCELLED (by
`system`, reason `approval_timeout_tukang` / `approval_timeout_owner`, lock off);
MENUNGGU_DEPOSIT after `due.deposit` -> EXPIRED (by `system`, lock off). The
router sweeps the stored orders before every render (`sweepOrders`).

## Screens
- `#/book/<tukang>`: unchanged hero + date rows; the price card shows the deal
  total and the deposit rule; a Scope preview (`scopeCard`, collapsed) and the
  gate rules (24 h / 48 h approvals, 24 h deposit, cancellation bands). "Ya,
  pesan" creates the order (DRAFT) and opens `#/booking/<id>?new=1`.
- `#/booking/<id>`: success header (new), escrow state, the full Scope, the gate
  card (tukang SIMULASI approve; homeowner 3 questions + approve; "Minta
  dijelaskan manusia"), deposit button (filled, `disabled` until both approve;
  opens the escrow screen), chat link, after the deposit: work steps (start,
  handover, confirm + release, SIMULASI) and change orders; cancel with a
  confirmation sheet that shows the split.
- `#/escrow/<id>`: SIMULASI banner, state, amounts (total, deposit, held,
  remaining), pay deposit (filled; disabled unless MENUNGGU_DEPOSIT), ledger
  rows with keys, audit log.
- `#/chat` list (rows link to threads, unread count); `#/chat/<id>` thread:
  BETA tag, phone line, pinned Scope, filter SIMULASI note, messages (text,
  photo, offer, system) with read status, composer (sticky), "Tawar harga"
  (DRAFT only), SIMULASI tukang reply / accept / decline.
- `#/orders`: orders as cards with escrow state, approvals and an expandable
  Scope; legacy bookings as before.

## Config (`lib/config.js`, `ORDER`)
Binding numbers from Keputusan Final v1.1: deposit 40% of the A-01 base (no minimum), max
1.500.000, full escrow <= 500.000; approvals 24 h / 48 h; deposit window 24 h;
change orders cap 50%, de minimis 50.000 / 15 min; cancellation 48 h / 24 h,
50% max 100.000, 1 day max 200.000, platform 10% max 50.000; offers 70%-200%;
warranty 7 / 30 / 30 days and inspection 24 / 48 / 72 h per class.

## Testing
`tests/booking-chat.test.mjs`, seeded harness (mulberry32, N = 200):
- Property 1: random action sequences (approvals, wrong quiz answers, offers,
  time jumps, cancel, pay attempts): pay succeeds only from MENUNGGU_DEPOSIT
  with both approvals, and the rendered `#/booking/<id>` deposit button is
  `disabled` whenever an approval is missing.
- Property 2: random (from, to) pairs and random sequences: accepted iff edge;
  every log entry is an edge with by/at.
- Property 3: random move sequences with repeated keys: ledger rows unique by
  key, held = sum of unique rows, replay leaves the escrow identical.
- Property 4: random change-order proposals / approvals / funding: total never
  above deal price x 1.5.
- Property 5: random Indonesian numbers (digits, words, mixed, separators,
  prefixes) in random text: the rendered thread before the deposit contains
  no phone (no digit run of the number, no detection).
- Units: deposit 40% + clamps + <= 500.000 full escrow; auto-cancel at both
  approval deadlines (lock released); de minimis path; cancellation split;
  tukang approval refused on a locked day; chat never changes the price.
Smoke: the full flow through the router (book -> approve x2 -> deposit -> chat).
